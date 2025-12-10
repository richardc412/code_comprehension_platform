import { expect } from "https://unpkg.com/chai/chai.js";
import {
  extractFunctionName,
  generateArguments,
  getOllamaResponse
} from "./mock_python_handler.js";

describe("pythonHandler", function () {
  describe("extractFunctionName", function () {
    it("return the function name when a valid function string is provided", function () {
      expect(extractFunctionName("def foo(param1, param2):")).to.equal("foo");
    });

    it("return null when the function string does not contain a valid function definition", function () {
      expect(extractFunctionName("This is not a function definition")).to.equal(
        null
      );
    });

    it("return null when the function string is empty", function () {
      expect(extractFunctionName("")).to.equal(null);
    });

    it("return null when the function name is empty", function () {
      expect(extractFunctionName("def ():")).to.equal(null);
    });

    it('return the function name when there are extra spaces around "def"', function () {
      expect(
        extractFunctionName("  def    another_function (param1, param2):")
      ).to.equal("another_function");
    });

    it("return the function name when there are extra spaces before colon", function () {
      expect(
        extractFunctionName("  def another_function(param1, param2)       :")
      ).to.equal("another_function");
    });

    it("handle function names with underscores and numbers", function () {
      expect(extractFunctionName("def function_1_name(param):")).to.equal(
        "function_1_name"
      );
    });

    it("return error when there are invalid characters", function () {
      expect(
        extractFunctionName("  def anoth*&er_fun@ction(param1, param2):")
      ).to.equal(null);
    });
  });

  describe("generateArguments", function () {
    it("return an empty array when argNum is 0", function () {
      expect(generateArguments(0, true)).to.deep.equal([]);
    });

    it("return an empty array when argNum is -21", function () {
      expect(generateArguments(-21, true)).to.deep.equal([]);
    });

    it("return an empty array when argNum is undefined", function () {
      expect(generateArguments(undefined, false)).to.deep.equal([]);
    });

    it("return an empty array when argNum is null", function () {
      expect(generateArguments(null, true)).to.deep.equal([]);
    });

    it("generate integer arguments when inputType = Integer", function () {
      expect(generateArguments(3, "Integer")).to.deep.equal([
        "int(sys.argv[1])",
        "int(sys.argv[2])",
        "int(sys.argv[3])",
      ]);
    });

    it("generate string arguments when inputType = String", function () {
      expect(generateArguments(3, "String")).to.deep.equal([
        "sys.argv[1]",
        "sys.argv[2]",
        "sys.argv[3]",
      ]);
    });

    it("should handle argNum as 1 and inputType = Integer", function () {
      expect(generateArguments(1, "Integer")).to.deep.equal([
        "int(sys.argv[1])",
      ]);
    });

    it("should handle argNum as 1 and inputType = String", function () {
      expect(generateArguments(1, "String")).to.deep.equal(["sys.argv[1]"]);
    });

    it("should generate the correct number of arguments based on argNum", function () {
      expect(generateArguments(5, "String")).to.deep.equal([
        "sys.argv[1]",
        "sys.argv[2]",
        "sys.argv[3]",
        "sys.argv[4]",
        "sys.argv[5]",
      ]);
    });
  });
  
  describe("getOllamaResponse", () => {
    it("should return the correct response when the API response is correctly parsed", async () => {
      // Mock a realistic input
      const input = "Add two integers together" + "Generate a Python function as just described. The function has to be named foo. Only return the python code. Do not include backticks.";
      // Hardcode a mock response based on a real response got in the past
      const mockResponse = {
        model: "llama3",
        created_at: "2024-07-08T08:12:14.182880878Z",
        response: "def foo(a, b):\n    return a + b",
        done: true,
        done_reason: "stop",
        context: [
          128006, 882, 128007, 271, 2261, 1403, 26864, 3871, 20400, 264, 13325,
          734, 439, 1120, 7633, 13, 578, 734, 706, 311, 387, 7086, 15586, 13,
          8442, 471, 279, 10344, 2082, 13, 3234, 539, 2997, 1203, 36178, 13,
          128009, 128006, 78191, 128007, 271, 755, 15586, 2948, 11, 293, 997, 262,
          471, 264, 489, 293, 128009,
        ],
        total_duration: 18723787022,
        load_duration: 16262076582,
        prompt_eval_count: 42,
        prompt_eval_duration: 1323154000,
        eval_count: 12,
        eval_duration: 1084247000,
      };

      const fakeFetcher = sinon.fake.resolves({
        ok: true,
        status: 200,
        json: async () => mockResponse,
      });

      const result = await getOllamaResponse(input, fakeFetcher);

      // The function should correctly retrieve the code from the response
      expect(result).to.equal("def foo(a, b):\n    return a + b");
    });


    it("should throw an error when the API returns a 500 response", async () => {
      const input = "Test prompt";

      const fakeFetcher = sinon.fake.resolves({
        ok: false,
        status: 500,
      });

      try {
        await getOllamaResponse(input, fakeFetcher);
        expect.fail("Expected an error to be thrown");
      } catch (error) {
        expect(error).to.be.an("Error");
        expect(error.message).to.equal("Ollama API returned status 500");
      }
    });

    it("should throw an error if there is some other error", async function () {
      const input = "Test prompt";
      const mockErrorMessage = "Some other error";

      const fakeFetcher = sinon.fake.rejects(new Error("Some other error"));

      try {
        await getOllamaResponse(input, fakeFetcher);
        throw new Error(
          "Expected getOllamaResponse to throw a mock error, but got no error"
        );
      } catch (error) {
        expect(error.message).to.include(mockErrorMessage);
      }
    });
  });
});
