// These are browser test friendly functions copied from the real pythonHandler.js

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
      // TODO: Handle empty inputType
    }
  }
  return snippets;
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