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

let messages:BaseMessage[] = []

messages.push(new HumanMessage("帮我计算 23 + 19"))

const result1 = await agent.invoke({ messages });

const anwser1 = result1.messages.at(-1)?.content?.toString() ?? "";
console.log(`第一轮`,anwser1);

messages = result1.messages

messages.push(new HumanMessage("那么再加 8 那?"))


const reulst2 = await agent.invoke({messages});

const anwser2 = reulst2.messages.at(-1)?.content?.toString()??"";
console.log("第二轮：",anwser2);



