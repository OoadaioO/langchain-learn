# LangChain

- [LangChain](#langchain)
  - [简单概念了解](#简单概念了解)
  - [一、Start —— 项目初始化](#一start--项目初始化)
  - [二、基本聊天调用 —— 直接调用模型](#二基本聊天调用--直接调用模型)
  - [三、PromptTemplate —— 提示词复用](#三prompttemplate--提示词复用)
  - [四、chain —— 流程复用](#四chain--流程复用)
  - [五、StringOutputParser —— 提取 AI 回复文本](#五stringoutputparser--提取-ai-回复文本)
  - [六、zod 结构化输出 —— 验证输出结果](#六zod-结构化输出--验证输出结果)
  - [七、tool —— 简单工具调用](#七tool--简单工具调用)
  - [八、工具路由 —— 让ai决定调用哪个工具](#八工具路由--让ai决定调用哪个工具)
  - [参考](#参考)


## 简单概念了解

**LangChain 是一个用于开发基于大型语言模型（LLMs）应用程序的框架。** 它可以帮助开发者将 LLMs 与外部数据源（如文档、数据库）和计算能力连接起来。通过使用 LangChain，可以构建出更复杂、更具上下文感知能力的 AI 应用，例如聊天机器人或智能问答系统。

> Agent = Model + Harness ， LanChain `create_agent` 提供了最小可配置的 `harness`


- Model —— 模型接口
- Prompts —— 提示词管理
- Chains —— 链式调用 - 流程控制
- Retrivers & Vector Stores —— 外部知识库 — RAG 基石
- Agents —— 智能体 — 自主决策

## 一、Start —— 项目初始化 

初始化一个 typescript 项目，安装相关依赖。

1. 安装项目依赖

	```shell
	npm install langchain @langchain/core @langchain/ollama
	npm install -D typescript tsx @types/node
	npx tsc --init
	```

2. package.json 配置

	```json
	{
		"type": "module",
		"scripts": {
		"dev": "tsx src/01-basic-chat.ts"
		}
	}

	```


## 二、基本聊天调用 —— 直接调用模型


> 最简单的模型调用

- 字符串方式调用模型

```typescript

import { ChatOllama } from "@langchain/ollama";

const model = new ChatOllama({
	baseUrl:`http://127.0.0.1:11434`,
	model:"gemma4:e4b",
	temperature:0.7,
	think:false
});

const response = await model.invoke("你好，请用 Typescript 学习者能理解的方式解释 LangChain.")
console.log(response.content);

```


> model.invoke: 把输入交给模型并等待这次调用返回结果，是一次请求响应。


- 消息方式调用模型

```typescript

const response = await model.invoke([
	new SystemMessage("你是一个严谨但易懂的 TypeScript 后端开发导师"),
	new HumanMessage("LangChain 里的 model.invoke 是什么？请用一个生活类比解释."),
])

```


- SystemMessage —— 限制规则
- HumanMessage —— 用户具体内容
- invoke —— 调用模型
- response.content —— 模型响应


## 三、PromptTemplate —— 提示词复用

PromptTemplate 用于构建标准化的输入指令。

> 想象你正在写信，**PromptTemplate** 就是一个**信件的模板**。
> 
> 它预设了信件的结构（比如“尊敬的[收件人]，您好。关于[主题]，我希望您能[请求内容]。”），你只需要在方括号 `[]` 里的地方填入具体信息（比如“张三”、“项目报告”），就能生成一封完整的、格式统一的信。


```typescript

const prompt = PromptTemplate.fromTemplate(`
你是一个 TypeScript 学习导师。

请用初学者能理解的方式解释这个概念：

概念: {concept}

要求：
- 不超过100字
- 给一个简单类比
`);

const formattedPrompts = await prompt.format({
  concept: "PromptTemplate",
});

const response = await model.invoke(formattedPrompts);


```

1. `PromptTemplate` 创建模板对象 `prompt`
2. `prompt` 格式化输入 `formattedPrompts`
3. `model.invoke` 调用输入

> 模板中变量使用 `{}` 声明，如果需要使用 `{}` 需要双括号引用 `{{}}`
>
> e.g
>
> `{{"name":"name",age:123}}`

## 四、chain —— 流程复用

> 将步骤声明成可以重复的流程，方便后续重复调用


```typescript
const prompt = PromptTemplate.fromTemplate(`
  你是一个 TypeScript 导师。
  请用一句话解释:{concept}
`);

const chain = prompt.pipe(model);

const response = await chain.invoke({
  concept:"Runnable"
})
```

流水线： 输入变量 -> prompt -> model -> 输出

`prompt.format() + model.invoke()` vs `prompt.pipe()`
- `prompt.format() + model.invoke()` —— 手动控制每一步
- `prompt.pipe()` —— 把步骤声明称一个可以复用的流程


## 五、StringOutputParser —— 提取 AI 回复文本

> 模型结果后面可以追加解析器对内容进行解析转换

将模型输出的 `AIMessage` 转换成文本输出

```typescript
const prompt = PromptTemplate.fromTemplate(`
 你是一个 Typescript 导师  

 请用一句话解释: {concept}
`);

const parser = new StringOutputParser();

const chain = prompt.pipe(model).pipe(parser);

const result = await chain.invoke({
  concept:"StringOutputParser"
})
// result 是经过解析后的模型 content 字符串
console.log(result)
```

输入变量 -> prompt -> model -> parser -> 字符串


## 六、zod 结构化输出 —— 验证输出结果

> 有时候需要对模型输出的内容进行结构化验证，当需要模型输出是 json 的时候尤为重要。部分模型总是无法按照指令输出正确的 json 格式，或文不对题，或输出了 markdown 代码包裹的 json 。zod 可以帮助快速验证，遇到错误的时候抛出异常。

```typescript


const chain = prompt.pipe(model);
const response = await chain.invoke({
  concept:"PromptTemplate"
})
const text  = response.content.toString();

const schema = z.object({
  topic:z.string(),
  summary:z.string(),
  example:z.string()
})
const data = schema.parse(JSON.parse(text))

```

> 技巧：
> 
> - temperature:0  ： 让输出更稳定，temperature 值越大多样性越强，反之则多样性越弱。—— 同样的问题期望获得相同答案就选地阈值 0。
> - prompt 中需要明确要求 "只输出JSON, 禁止使用代码块包裹"

模型输出文本 -> JSON.parse -> Zod 校验

## 七、tool —— 简单工具调用

> tool 可以帮助`模型`和`harness`知道：
> 
> 1. 什么时候调用工具
> 2. 工具需要的输入参数
> 3. 运行时具体执行的方法


Tool的本质：

工具名 + 工具说明 + 参数结构 + 真正执行函数

- description： 模型使用，用于判断“什么时候用这个工具”
- schema：模型和程序使用，帮助模型生成正确的参数，帮助程序校验参数
- 函数题：运行时真正执行的业务逻辑



```typescript

import { tool } from "@langchain/core/tools";
import z from "zod";

const addTool = tool(
  async ({ a, b }) => {
    return `${a + b}`;
  },
  {
    name: "add",
    description: "计算两个数字和",
    schema: z.object({
      a: z.number().describe("第一数字"),
      b: z.number().describe("第二个数字"),
    }),
  },
);

const result = await addTool.invoke({ a: 3, b: 5 });

console.log(result);



```

## 八、工具路由 —— 让ai决定调用哪个工具


> 工具调用流程：
> 
> 问题 -> PromptTemplate -> 模型输出 JSON 决策 -> JSON.parse -> 调用 addTool -> 输出结


1. AI 做决策

   根据用户问题和工具说明，决定

   - 是否调用工具
   - 用哪个工具
   - 工具参数是什么

2. 程序做执行和控制

   程序负责

   - 调用模型
   - 解析模型输出
   - 校验参数
   - 调用真实工具函数
   - 拿到工具结果


```typescript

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

```

更进一步，将结果返回给模型

```typescript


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


```


Agent 循环雏形：

模型 -> 工具 -> 模型


## 参考

https://docs.langchain.com/