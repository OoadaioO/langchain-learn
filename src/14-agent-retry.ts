import { ChatOllama } from "@langchain/ollama";
import {
  BaseMessage,
  createAgent,
  HumanMessage,
  tool,
  toolRetryMiddleware,
} from "langchain";
import z from "zod";
import { ollamaHost } from "./base/env.js";

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

let callCount = 0;

const unstableTool = tool(
  async ({ value }) => {
    callCount += 1;
    console.log(`工具调用次数:`, callCount);

    if (callCount < 3) {
      throw new Error("模拟临时故障");
    }
    return `工具处理成功：${value}`;
  },
  {
    name: "unstable_tool",
    description: "处理一个字符串，但前两次可能临时失败。用户要求测试重试时使用",
    schema: z.object({
      value: z.string().describe("需要处理的字符串"),
    }),
  },
);

const agent = createAgent({
  model,
  tools: [unstableTool],
  systemPrompt:
    "你是一个简洁的中文助手。用户要求测试重试时，必须使用 unstable_tool。",
  middleware: [
    toolRetryMiddleware({
      maxRetries: 2,
      onFailure: "error",
      initialDelayMs: 100,
      backoffFactor: 1,
      jitter: false,
    }),
  ],
});

let messages: BaseMessage[] = [
  new HumanMessage("请测试重试机制，处理字符串 hello"),
];
const result = await agent.invoke({ messages });

console.log(result.messages);

console.log(result.messages.at(-1)?.content.toString());

