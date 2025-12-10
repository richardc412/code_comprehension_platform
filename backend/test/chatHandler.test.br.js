import { expect } from "https://unpkg.com/chai/chai.js";
import { getOllamaChat } from "./mock_chat_handler.js";

describe("chatHandler", () => {
  describe("getOllamaChat", () => {
    it("should handle a successful non-streaming response", async () => {
      const user_name = "John";
      const question_prompt = "How does quicksort work?";
      const chat_history = [
        {
          role: "user",
          content: "Hello can you tell me...",
        },
      ];
      const stream = false;

      // We are not testing sanitizeIntents(.) in browser because node-nlp does not have a browser compatible
      // version. So just let it do nothing to the chat_history
      const sanitizeIntentsStub = sinon.fake.resolves((input) => input);

      const mockResponse = {
        model: "llama3",
        created_at: "2024-07-16T04:40:51.74135564Z",
        message: {
          role: "assistant",
          content: "Quicksort is a divide-and-conquer algorithm...",
        },
      };

      const fakeFetcher = sinon.fake.resolves({
        ok: true,
        status: 200,
        json: async () => mockResponse,
      });

      const result = await getOllamaChat(
        user_name,
        question_prompt,
        chat_history,
        sanitizeIntentsStub,
        stream,
        fakeFetcher
      );

      expect(sanitizeIntentsStub.calledOnce).to.be.true;
      expect(fakeFetcher.calledOnce).to.be.true;
      expect(fakeFetcher.firstCall.args[0]).to.equal(
        "http://ollama:11434/api/chat"
      );
      expect(result).to.deep.equal(
        "Quicksort is a divide-and-conquer algorithm..."
      );
    });

    it("should handle a successful streaming response", async () => {
      const user_name = "John";
      const question_prompt = "How does quicksort work?";
      const chat_history = [
        {
          role: "user",
          content: "Hello can you tell me...",
        },
      ];
      const stream = true;
  
      const sanitizeIntentsStub = sinon.fake.resolves((input) => input);
  
      // Mock stream data
      const mockStreamData = [
        '{"model":"llama3","created_at":"2024-07-18T08:57:10.332642733Z","message":{"role":"assistant","content":"Quick"},"done":false}',
        '{"model":"llama3","created_at":"2024-07-18T08:57:10.432642733Z","message":{"role":"assistant","content":"sort "},"done":false}',
        '{"model":"llama3","created_at":"2024-07-18T08:57:10.532642733Z","message":{"role":"assistant","content":"is "},"done":false}',
        '{"model":"llama3","created_at":"2024-07-18T08:57:10.632642733Z","message":{"role":"assistant","content":"a "},"done":false}',
        '{"model":"llama3","created_at":"2024-07-18T08:57:10.732642733Z","message":{"role":"assistant","content":"divide-and-conquer algorithm"},"done":true}'
      ];
  
      // Create a ReadableStream from web-streams-ponyfill
      const mockStream = new ReadableStream({
        start(controller) {
          mockStreamData.forEach(chunk => controller.enqueue(new TextEncoder().encode(chunk)));
          controller.close();
        }
      });

      // Put the mock stream into mock response
      const mockResponse = {
        ok: true,
        status: 200,
        body: mockStream
      };

      const fakeFetcher = sinon.fake.resolves(mockResponse);

      const result = await getOllamaChat(
        user_name,
        question_prompt,
        chat_history,
        sanitizeIntentsStub,
        stream,
        fakeFetcher
      );

      // Check if the result is a ReadableStream
      expect(result).to.be.an.instanceOf(ReadableStream);

      // Read the stream
      const reader = result.getReader();
      let accumulatedData = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulatedData += value;
      }

      // Check the final content
      expect(accumulatedData).to.equal("Quicksort is a divide-and-conquer algorithm");

      expect(sanitizeIntentsStub.calledOnce).to.be.true;
      expect(fakeFetcher.calledOnce).to.be.true;
      expect(fakeFetcher.firstCall.args[0]).to.equal("http://ollama:11434/api/chat");
    });
    
    it("should handle an error response", async () => {
      const user_name = "John";
      const question_prompt = "How does quicksort work?";
      const chat_history = [
        {
          role: "user",
          content: "Hello can you tell me...",
        },
      ];
      const stream = false;

      // Stub the sanitizeIntents(.)
      const sanitizeIntentsStub = sinon.fake.resolves((input) => input);

      const fakeFetcher = sinon.fake.resolves({
        ok: false,
        status: 500,
        json: {},
      });

      try {
        await getOllamaChat(
          user_name,
          question_prompt,
          chat_history,
          sanitizeIntentsStub,
          stream,
          fakeFetcher
        );
        throw new Error("Expected to get an error but did not.");
      } catch (error) {
        expect(error.message).to.equal("Ollama API returned status 500");
      }
    });
  });
});
