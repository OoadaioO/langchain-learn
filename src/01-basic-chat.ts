import { ChatOllama } from "@langchain/ollama";
import { HumanMessage,SystemMessage } from "langchain";

const model = new ChatOllama({
	baseUrl:`http://192.168.0.197:11434`,
	model:"gemma4:e4b",
	temperature:0.7,
	think:false
});

// const response = await model.invoke("你好，请用 Typescript 学习者能理解的方式解释 LangChain.")

const response = await model.invoke([
	new SystemMessage("你是一个严谨但易懂的 TypeScript 后端开发导师"),
	new HumanMessage("LangChain 里的 model.invoke 是什么？请用一个生活类比解释."),
])


console.log(response.content);
