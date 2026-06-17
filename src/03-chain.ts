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
 你是一个 Typescript 导师  

 请用一句话解释: {concept}
`);

const chain = prompt.pipe(model);


const response1 = await chain.invoke({
  concept:"PromptTemplate"
})

const response2 = await chain.invoke({
  concept: "Runnable",
});



console.log(`PromptTemplate:`,response1.content);
console.log(`Runnable:`,response2.content);
