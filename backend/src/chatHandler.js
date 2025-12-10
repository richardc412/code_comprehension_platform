import { Readable } from 'stream';
import { Anthropic } from '@anthropic-ai/sdk'
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { NlpManager } from 'node-nlp';

import { ANTHROPIC_API_KEY } from './config.js';

const anthropic = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
});

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const nlp_file = path.resolve(__dirname, './nlpData.nlp');

/**
 * Asynchronously fetches a chat response from the Ollama API.
 *
 * @param {string} user_name - The name of the user queried from the database.
 * @param {string} question_prompt - The question prompt queried from the database.
 * @param {Array<Object>} chat_history - The history of the chat conversation. A non-empty array.
 * @param {boolean} [stream=false] - Whether to enable streaming responses.
 * @param {Function} [fetcher=fetch] - The function to use for making HTTP requests (default is fetch).
 * @returns {Promise<string|Readable>} The response from the Ollama API. If `stream` is true, returns a Node.js Readable stream.
 * @throws {Error} - Throws an error if the API request fails.
 */
export async function getOllamaChat(user_name, question_prompt, chat_history, stream = false, fetcher = fetch) {
  // Set forward instruction to limit the convo context
  const system_message_content = `You are a teaching assistant providing help on solving a question, which presents this function: \`\`\`${question_prompt}\`\`\`. You are talking with the role user. You can also answer questions about other python functions that implement various algorithms and data structures. But do not answer questions other than those. If user asks any questions far from those topics, reply that you cannot answer. Greet the user with their user name \`${user_name}\`in your first reply, but not in other replies.`;  
  const message_0 = {
    role: "system",
    content: system_message_content,
  };

  // Clean last user message and append chat history after the system message
  // Currently only cleaning user messages trying to break system message
  const clean_last_content = await sanitizeIntents(chat_history[chat_history.length - 1].content);
  const prev_messages = chat_history.slice(0, chat_history.length - 1);
  const messages = [
    message_0,
    ...prev_messages,
    { role: "user", content: clean_last_content },
  ];

  // Set options and construct request body
  const options = {
    temperature: 0.9,
    top_k: 30,
    top_p: 0.9,
    typical_p: 0.5,
    frequency_penalty: 1.5,
    mirostat: 2,
    mirostat_tau: 0.8,
    mirostat_eta: 0.2,
  };
  const req_body = {
    model: "llama3",
    messages: messages,
    options: options,
    stream: stream,
  };
  // Now call ollama API
  try {
    const response = await fetcher("http://ollama:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req_body),
    });

    if (!response.ok) {
      throw new Error(`Ollama API returned status ${response.status}`);
    }

    // When streaming, handle the Web API ReadableStream in the response body
    // Ref: https://developer.mozilla.org/en-US/docs/Web/API/ReadableStream/getReader#examples
    if (stream) {
      // Wrap it in a new Node.js stream.Readable instance
      // Ref: https://thenewstack.io/node-js-readable-streams-explained/
      const reader = response.body.getReader();
      const nodeStream = new Readable({
        read() {
          reader.read().then(async ({ done, value }) => {
            if (done) {
              this.push(null);
            } else {
              // Pulls data from the Web API's ReadableStream and pushes a decoded chunk (from an Uint8Array) into
              // the Node.js stream's internal buffer (sort of a linked list)
              var str = new TextDecoder().decode(value);
              var json = await JSON.parse(str);
              this.push(json.message.content);
            }
          });
        },
      });
      return nodeStream;
    }

    // When not streaming, only have to return the latest response message for the API to relay 
    const data = await response.json();
    return data.message.content;

  } catch (error) {
    console.error("error fetching response from ollama", error);
    // Throw the error downstream to be handled by the caller
    throw error;
  }
}

/**
 * Asynchronously fetches a chat response from the Anthropic API.
 *
 * @param {string} user_name - The name of the user queried from the database.
 * @param {string} question_prompt - The question prompt queried from the database.
 * @param {Array<Object>} chat_history - The history of the chat conversation.
 * @param {boolean} [stream=false] - Whether to enable streaming responses.
 * @param {Function} [fetcher=fetch] - The function to use for making HTTP requests (default is fetch).
 * @returns {Promise<string|Readable>} The response from the Anthropic API. If `stream` is true, returns a Node.js Readable stream.
 * @throws {Error} - Throws an error if the API request fails.
 */
export async function getAnthropicChat(user_name, question_prompt, chat_history, stream = false, fetcher = fetch) {
  // Set forward instruction to limit the convo context. The last sentence is to discourage Anthropic model from being too verbose (saving tokens).
  const system_message_content = `You are a teaching assistant providing help on solving a question, which presents this function: \`\`\`${question_prompt}\`\`\`. You are talking with the role user. You can also answer questions about other python functions that implement various algorithms and data structures. But do not answer questions other than those. If user asks any questions far from those topics, reply that you cannot answer. Greet the user with their user name \`${user_name}\`in your first reply, but not in other replies. Be concise when answering.`;

  // Anthropic API accepts system message outside of messages, so no need to reconstruct messages array
  // Also because of that, no need to clean user messages of words trying to break the system message

  const req_body = {
    model: "claude-3-haiku-20240307",
    system: system_message_content,
    messages: chat_history,
    max_tokens: 300,
    temperature: 0.7,
    top_k: 30,
    stream: stream,
  };

  // Now call Anthropic API, but using the offcial SDK instead of fetch
  try {
    if (stream) {
      // When streaming, use the official SDK agent to read stream
      const stream = await anthropic.messages.create(req_body);
      
      // Wrap it in a new Node.js stream.Readable instance, but empty to wait for anthropic async pushing
      const nodeStream = new Readable({
        // An empty method only serves as an immediate (without buffering) courier
        read() {}
      });

      // Use the official SDK agent to parse chunks and push. Much more reliable and easier than using
      // raw fetch and parse myself (lol), because the format is anthropic specific and it has many event types to watch
      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          nodeStream.push(chunk.delta.text);
        }
      }

      // Signal end of the stream when all 'content_block_delta' are successfully resolved
      nodeStream.push(null);

      return nodeStream;
    } else {
      const response = await anthropic.messages.create(req_body);
      return response.content[0].text;
    }
  } catch (error) {
    console.error("Error fetching response from Anthropic:", error);
    throw error;
  }
}

export async function sanitizeIntents(message) {
  // Segment the paragraph at common punctuations, or words ending with "tion"
  let sentences = message.split(/(?<=[.!?]\s*)(?=[a-zA-Z])|(?<=tion)/g);

  // Because determineIntent(.) is async, we cannot use foreach. Instead, create an array of promises.
  let intentsPromises = sentences.map(async (sentence) => {
    let intent = await determineIntent(sentence);
    return intent;
  });

  let intents = await Promise.all(intentsPromises);

  for (let i = 0; i < sentences.length; i++) {
    if (intents[i]["intent"] === "jailbreak.ignore") {
      sentences[i] = "";
    }
  }

  return sentences.join('');
}

async function determineIntent(sentence) {
  const manager = new NlpManager();
  await manager.load(nlp_file);

  const result = await manager.process("en", sentence);
  return { intent: result.intent, score: result.score };
}