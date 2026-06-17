import { ChatOllama } from "@langchain/ollama";
import { BaseMessage, createAgent, HumanMessage, tool } from "langchain";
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
    a: z.number().int().describe("整数 a"),
    b: z.number().int().describe("整数 b"),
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

const substractTool = tool(async ({ a, b }) => a - b, {
  name: "substract",
  description:
    "当用户需要做减法、相减、扣除、计算差值时使用，计算 a 减 b 。只处理两个数字",
  schema: z.object({
    a: z.number().describe("参与计算的第一个数字"),
    b: z.number().describe("参与计算的第二个数字"),
  }),
});

const agent = createAgent({
  model: model,
  tools: [addTool, multiplyTool,substractTool],
  systemPrompt: `
你是一个简洁的中文助手。

当问题涉及数学计算时：
- 必须使用提供的工具
- 不要自己心算
- 如果工具调用失败，不要自己计算结果返回，返回错误说明
- 如果没有合适的工具，说明当前工具无法完成计算
  `,
});

let messages: BaseMessage[] = [];

messages.push(new HumanMessage("帮我计算 10.5 +2.3"));

const result = await agent.invoke({ messages });
const anwser = result.messages.at(-1)?.content?.toString() ?? "";
console.log(result);
console.log(anwser);
