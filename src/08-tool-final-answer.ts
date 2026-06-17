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


const routePrompt = PromptTemplate.fromTemplate(`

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

const finalPrompt = PromptTemplate.fromTemplate(`
你是一个简洁的中文助手

用户原始问题:
{question}

工具执行结果:
{toolResult}

请基于工具结果回答用户

`)

const routeChain = routePrompt.pipe(model);

const finalChain = finalPrompt.pipe(model);

const question = `帮我计算 23 + 19 ，并告诉我结果是什么`


const routeResp = await routeChain.invoke({question:question});

const decision = JSON.parse(routeResp.content.toString());

if(decision.tool === "add"){
	const toolResult = await addTool.invoke(decision.args);
	const finalResp = await finalChain.invoke({
		question,
		toolResult
	})
	console.log(finalResp.content);
	
}else{
	console.log(`模型回答:`,decision.answer);
}
