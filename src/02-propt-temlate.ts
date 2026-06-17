import { PromptTemplate } from "@langchain/core/prompts";
import { ChatOllama } from "@langchain/ollama";
import { HumanMessage, SystemMessage } from "langchain";

const model = new ChatOllama({
  baseUrl: `http://192.168.0.197:11434`,
  model: "gemma4:e4b",
  temperature: 0.7,
  think: false,
});

const prompt = PromptTemplate.fromTemplate(`
你是一个 TypeScript 学习导师。

请用初学者能理解的方式解释这个概念：

概念: {concept}

要求：
- 不超过100字
- 给一个简单类比
`);

const formattedPrompts = await prompt.format({
  concept: "Runnable",
});

const response = await model.invoke(formattedPrompts);

console.log(response.content);
