import ollama from 'ollama';
import { promises as fs } from 'fs';
import child_process from 'child_process';
import { openConnection, closeConnection } from './appService.js';
import { ANTHROPIC_API_KEY, LLM_SERVICE } from './config.js';
import { type } from 'os';

const PY_TEST_FILE = 'test.py';


// Verifies the student's description and sends the JSON through the response object
export async function verifyDescription(questionId, description, response, userID, timestarted, currTime, dataHandler) {
  const functionDescription = description + '. Generate a Python function as just described. Only return python code. Do not include backticks.';
  let ollamaCode;
  let error_flag = false;
  let passed = true;
  let testCaseResponse = [];
  let testNum = 0;

  try {
    // Redirect to corresponding LLM API based on env var from root
    let getLlmResponse = LLM_SERVICE === 'a' ? getAnthropicResponse : getOllamaResponse;
    ollamaCode = await getLlmResponse(functionDescription);

    // Pull test data per questionId
    const testCases = await dataHandler.getTestCaseByQuestionID(questionId);
    const argNum = testCases[0].Input.split(" ").length;
    const args = generateArguments(argNum, testCases[0].InputType);

    if (description.includes("def foo(")) {
      ollamaCode = "INVALID: Description is not in plain English.";
    } else if (extractFunctionName(ollamaCode) != "foo") {
      ollamaCode = "INVALID: Function is not named foo.";
    }

    await writeToPythonFile(ollamaCode, args);

    console.log("File written successfully");

    testNum = testCases.length;

    for (let i = 0; i < testCases.length; i++) {
      let testArgs = testCases[i].Input.split(" ");
      const expected = testCases[i].ExpectedOutput;

      try {
        const result = await testPythonFile(testArgs);
        passed = result === expected.toString() && passed;
        console.log(`result: ${result}, expected: ${expected}, passed: ${passed}`); // true if the output matches the expected result
        addTestCaseResponse(testCaseResponse, i + 1, testArgs, expected, result, result === expected.toString(), testCases[0].InputType);
      } catch (error) {
        console.error(error);
        addTestCaseResponse(testCaseResponse, i + 1, testArgs, expected, error, false, testCases[0].InputType);
        passed = false;
        error_flag = true;
      }
    }

    testCaseResponse.sort((a, b) => a.testNumber - b.testNumber);
    response.status(200).json({ message: "Got response back", code: ollamaCode, passed: passed, testCases: testCaseResponse });
  } catch (error) {
    console.log("!!!PYTHON ERROR CAUGHT: " + error);
    error_flag = true;
    response.status(500).json({ message: "Error occurred during processing", error: error.toString() });
  } finally {
    try {
      await dataHandler.addAttempt(questionId, userID, description, passed && !error_flag, timestarted, currTime, ollamaCode);
    } catch (error) {
      console.error("Error recording attempt: " + error);
    }
  }
}


function formatInput(input, inputType) {
  if (inputType === "String") {
      return input;
  } else if (inputType === "Integer") {
      if (Array.isArray(input)) {
          return input.map(item => parseInt(item));
      } else {
          return parseInt(input);
      }
  }
}

function formatOutput(value) {
  // In database schema, expected/output is a TEXT, and is supposed to contain one value, so we can expect only a simple string
  // Consequently, change this function if that changes.
  if (!value || typeof value !== "string") {
    console.error("In formatOutput(.), input has to be a truthy string");
    return null;
  }

  if (value === "True" || value === "False") {
    return value;
  }

  if (!isNaN(value) && value.trim() !== "") {
    return Number(value);
  }

  return value;
}

function addTestCaseResponse(testcases, testNum, input, expected, output, passed, inputType) {
  const inputRes = formatInput(input, inputType);
  const expectedRes = formatOutput(expected);
  const outputRes = formatOutput(output);
  testcases.push({testNumber: testNum, input: inputRes, expected: expectedRes, output: outputRes, passed: passed});
}

// Creates a new ollama conversation and runs it locally
// This is for local docker composed env
// Model needs to be in a ollama container locally running in parallel with the app container
export async function getOllamaResponse(input, fetcher = fetch) {
  // The weird `fetcher` argument is for convenience of testing with Sinon, who will override the default fetch method
  // Can use MSW instead, without need for extra arguments, but MSW needs a mock server
  try {
    const req_body = {
      model: 'llama3',
      prompt: input,
      stream: false,
    };

    const response = await fetcher(
      'http://ollama:11434/api/generate',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req_body),
      }
    );

    if (!response.ok) {
      throw new Error(`Ollama API returned status ${response.status}`);
    }

    const data = await response.json();

    return data['response'];
  } catch (error) {
    console.error("error fetching response from ollama", error);
    // Throw the error downstream to be handled by the caller
    throw error;
  }
}

  export async function getAnthropicResponse(input) {
    console.log(ANTHROPIC_API_KEY);
    const data = {
      "prompt": "Human: " + input + "Assistant: ",
      "model": `claude-v1`,
      "max_tokens_to_sample": 300,
    };
  
    const response = await fetch('https://api.anthropic.com/v1/complete', {
      method: 'POST',
      headers: {
        'x-api-key': ANTHROPIC_API_KEY,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(data),
    });
  
    const result = await response.json();
    console.log(result);
    return result.completion.trimStart();
  }

// Looks for the first function defined by "def" and returns its name, uses RegEx matching
export function extractFunctionName(functionString) {
  const functionPattern = /def\s+([a-zA-Z0-9_]+)\s*\(/;
  const match = functionString.match(functionPattern);
  return match ? match[1] : null;
}

// Creates an argument string for building python file, uses isInt to convert to integer
export function generateArguments(argNum, inputType) {
  const snippets = [];
  for (let i = 1; i <= argNum; i++) {
    if (inputType == "Integer") {
      snippets.push(`int(sys.argv[${i}])`);
    } else if (inputType == "String") {
      snippets.push(`sys.argv[${i}]`);
    } else {
      snippets.push("");
    }
  }
  return snippets;
}

// Adds a print statement that takes cmd line args to the generated code and writes it to a .py file
// NOTE: Input limited by command line args - will always be received as strings
async function writeToPythonFile(code, args) {
  try {
    let functionName = extractFunctionName(code);
    let printCode = `${code}\nimport sys\nprint(${functionName}(${args}))`;
    await fs.writeFile(PY_TEST_FILE, printCode);
  } catch (err) {
    console.error('Error writing file:', err);
    throw err;
  }
}

// Runs the command "python3 test.py arg1 arg2 ..." returns the result
// NOTE: python3 is the python command for macOS, Linux, on Windows it is likely just 'python'
// NOTE: pythonProcess data is returned as a byte buffer, use toString() to convert to a string
// NOTE: Uses a promise due to the asynchronous nature of child_process spawn
function testPythonFile(args) {
  return new Promise((resolve, reject) => {
    const spawn = child_process.spawn;
    const pythonProcess = spawn('python3', [PY_TEST_FILE].concat(args));
    let ans = '';

    pythonProcess.stdout.on('data', (data) => {
      ans += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      console.error(`PYTHON ERROR -- stderr: ${data}`);
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        reject(`Process exited with code: ${code}`);
      } else {
        resolve(ans.trim());
      }
    });
  });
}