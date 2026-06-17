import { ChatOllama } from "@langchain/ollama";
import {
  createAgent,
  HumanMessage,
  modelRetryMiddleware,
} from "langchain";
import { ollamaHost } from "./base/env.js";

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

const agent = createAgent({
  model,
  tools: [],
  systemPrompt: "你是一个简洁的中文助手。",
  middleware: [
    modelRetryMiddleware({
      maxRetries: 2,
      onFailure: "error",
      initialDelayMs: 100,
      backoffFactor: 1,
      jitter: false,
    }),
  ],
});

try {
  const result = await agent.invoke({
    messages: [new HumanMessage("你好")],
  });

  console.log(result.messages);

  console.log(result.messages.at(-1)?.content.toString());
} catch (error) {
  if (error instanceof Error) {
    console.log(`模型调用失败: ${error.message}`);
  } else {
    console.log(`未知错误`);
  }
}
