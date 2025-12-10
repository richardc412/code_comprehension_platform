// Copied from the real chatHandler.js, but with dependency injection and equivalent stream class replacement

export async function getOllamaChat(user_name, question_prompt, chat_history, sanitizer, stream = false, fetcher = fetch) {
  // Set forward instruction to limit the convo context
  const system_message_content = `You are a teaching assistant providing help on solving a question, which presents this function: \`\`\`${question_prompt}\`\`\`. You are talking with the role user. You can also answer questions about other python functions that implement various algorithms and data structures. But do not answer questions other than those. If user asks any questions far from those topics, reply that you cannot answer. Greet the user with their user name \`${user_name}\`in your first reply, but not in other replies.`;  
  const message_0 = {
    role: "system",
    content: system_message_content,
  };

  // Clean last user message and append chat history after the system message
  // Currently only cleaning user messages trying to break system message
  const clean_last_content = await sanitizer(chat_history[chat_history.length - 1].content);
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
      // Revised version just for the test, because no NodeStream anymore
      const reader = response.body.getReader();
      // Here we use ReadableStream from web-streams-ponyfill, which is consistent with what the mock
      // response stream is using in the tests. It should be equivalent with the real one.
      return new ReadableStream({
        start(controller) {
          function push() {
            reader.read().then(({ done, value }) => {
              if (done) {
                controller.close();
                return;
              }
              const str = new TextDecoder().decode(value);
              const json = JSON.parse(str);
              controller.enqueue(json.message.content);
              push();
            });
          }
          push();
        }
      });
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