import { ChatOllama } from "@langchain/ollama";
import {
  BaseMessage,
  createAgent,
  HumanMessage,
  tool,
  ToolCallLimitExceededError,
  toolCallLimitMiddleware,
} from "langchain";
import z from "zod";

const model = new ChatOllama({
  baseUrl: `http://192.168.0.197:11434`,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

const addTool = tool(async ({ a, b }) => a + b, {
  name: "add",
  description:
    "当用户需要做加法、求和、相加、合计两个数字时使用，只处理两个数字",
  schema: z.object({
    a: z.number().describe("整数 a"),
    b: z.number().describe("整数 b"),
  }),
});

const multiplyTool = tool(async ({ a, b }) => a * b, {
  name: "multiply",
  description:
    "当用户需要做乘法、相乘、计算倍数、计算两个数字的乘积时使用。只处理两个数字。",
  schema: z.object({
    a: z.number().describe("参与计算的第一个数字"),
    b: z.number().describe("参与计算的第二个数字"),
  }),
});

const subtractTool = tool(async ({ a, b }) => a - b, {
  name: "subtract",
  description:
    "当用户需要做减法、相减、扣除、计算差值时使用，计算 a 减 b 。只处理两个数字",
  schema: z.object({
    a: z.number().describe("参与计算的第一个数字"),
    b: z.number().describe("参与计算的第二个数字"),
  }),
});

const agent = createAgent({
  model: model,
  tools: [addTool, multiplyTool, subtractTool],
  systemPrompt: `你是一个简洁的中文助手。`,
  middleware: [
    toolCallLimitMiddleware({
      runLimit: 1,
      exitBehavior: "error",
    }),
  ],
});

let messages: BaseMessage[] = [];

messages.push(new HumanMessage("先计算 23 + 19，再把结果乘以 8"));
try {
  const result = await agent.invoke({ messages });
  const anwser = result.messages.at(-1)?.content?.toString() ?? "";
  console.log(result);
  console.log(anwser);
} catch (error) {
  if (error instanceof ToolCallLimitExceededError) {
    console.log(`工具调用次数超限，轻简化问题或提高限制`);
  } else if (error instanceof Error) {
    console.log("Agent 执行失败：", error.message);
  } else {
    console.log(`未知错误`);
  }
}
