import { StringOutputParser } from "@langchain/core/output_parsers";
import { PromptTemplate } from "@langchain/core/prompts";
import { ChatOllama } from "@langchain/ollama";
import z from "zod/v3";

const model = new ChatOllama({
  baseUrl: `http://192.168.0.197:11434`,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

const prompt = PromptTemplate.fromTemplate(`
 你是一个严谨的 Typescript 导师  

 以JSON格式输出，只需要json内容字符串，不要输出其他内容，格式如下：

 {{
  "topic":"topic content",
  "summary":"summary content",
  "example":"example content",
  "description":"detail description"
}}



 要解释的概念是:{concept}

注意：禁止使用 markdown json 代码块包裹输出内容
`);

const schema = z.object({
  topic:z.string(),
  summary:z.string(),
  example:z.string()
}).strict();


const chain = prompt.pipe(model);

const response = await chain.invoke({
  concept:"PromptTemplate"
})

const text  = response.content.toString();

console.log(text);

const data = schema.parse(JSON.parse(text))

console.log(data)