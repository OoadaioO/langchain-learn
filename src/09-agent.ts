import { ChatOllama } from "@langchain/ollama";
import { createAgent, tool } from "langchain";
import z from "zod";

const model = new ChatOllama({
  baseUrl: `http://192.168.0.197:11434`,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

const addTool = tool(async ({ a, b }) => a + b, {
  name: "add",
  description: "calculate sum of two number",
  schema: z.object({
    a: z.number().describe("first input number"),
    b: z.number().describe("second input number"),
  }),
});

const agent = createAgent({
  model: model,
  tools: [addTool],
  systemPrompt:
    "你是一个简洁的中文助手。需要计算时必须使用工具，不要自己心算。",
});

const result = await agent.invoke({
  messages: [
    {
      role: "user",
      content: "帮我计算 23 +19 ，并告诉我结果",
    },
  ],
});


console.log(result.messages.at(-1)?.content);

