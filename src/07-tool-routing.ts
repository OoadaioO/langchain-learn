import { PromptTemplate } from "@langchain/core/prompts";
import { ChatOllama } from "@langchain/ollama";
import { tool } from "langchain";
import z from "zod";


const model = new ChatOllama({
  baseUrl: `http://192.168.0.197:11434`,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});


const addTool = tool(
	async ({a,b}) => a+b,
	{
		name:"add",
		description:"calculate sum of two number",
		schema:z.object({
			a:z.number().describe("first input number"),
			b:z.number().describe("second input number")
		})
	}
)


const prompt = PromptTemplate.fromTemplate(`

你是一个工具路由。

你只能输出 JSON，禁止使用markdown代码包裹。

可用工具:
1. add: 计算两个数字的和。参数: a number, b number,

用户问:
{question}

如果需要调用工具，输出
{{

"tool":"add"
"args":{{
 "a":number,
 "b":number
}}

}}

如果不需要调用工具，输出:

{{
"tool":"none",
"answer":string
}}

`);

const chain = prompt.pipe(model);

const resp = await chain.invoke(
	{
		question:"帮我计算 23+19"
	}
)

const decision = JSON.parse(resp.content.toString());

if(decision.tool === "add"){
	const result = await addTool.invoke(decision.args);
	console.log(`工具调用结果`,result);
}else{
	console.log(`模型回答:`,decision.answer);
}
