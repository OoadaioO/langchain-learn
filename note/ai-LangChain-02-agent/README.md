# LangChain Agent


## createAgent —— agent 调用单个工具

agent 会自动尝试完成：

模型判断 -> 工具调用 -> 模型总结


```typescript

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

```


## 多轮对话版 Agent —— 让 agent 调用支持历史消息

> 模型调用本身是无状态的。每一次请求都不知道上一次问了什么。
>
> 如果需要进行多轮会话，就需要维护一个消息列表，每一轮都将所有消息加入到列表中，传递给模型，让模型知道会话的历史。
>
> 多轮会话的本质：
> 
> 历史消息 + 新问题 -> 模型生成下一轮回答。
>
> 不是模型 "真记住了"，而是程序每次都把上下文重新提供给它。


```typescript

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

```


## Agent 调用多个工具

agent 可以自动将问题拆分成多次工具调用。


```typescript
const multiplyTool = tool(async ({ a, b }) => a * b, {
  name: "multiply",
  description: "计算两个数字乘积",
  schema: z.object({
    a: z.number().describe("第一个数字"),
    b: z.number().describe("第二个数字"),
  }),
});

const agent = createAgent({
  model: model,
  tools: [addTool, multiplyTool],
  systemPrompt: "你是一个简洁的中文助手，需要计算时必须调用工具",
});

let messages: BaseMessage[] = [];

messages.push(new HumanMessage("先计算 23 + 19 ，再把结果乘以 8"));

const result = await agent.invoke({ messages });
const anwser = result.messages.at(-1)?.content?.toString() ?? "";
console.log(result);
console.log(anwser);

```

真实的 LangChain Agent 调用并不是：

`一次模型调用 -> 一次工具调用 -> 结束`

而可能是:

` 模型 -> 工具 -> 模型 -> 工具 -> 模型 -> 最终答案`



### 小结

LangChain Agent 基础：

- `tool` 定义工具
- `createAgent` 创建 agent
- `messages` 作为输入和历史
- agent 自动决定是否调用工具
- agent 可以连续调用多个工具
- `result.messages` 记录完整轨迹


## 让工具选择更稳定

Agent 选错工具，通常不是代码问题，而是工具说明不够清楚，模型主要看这几个信息：

- name
- description
- schema 字段描述
- systemPrompt

现在的工具可能是这样：

```typescript
description: "计算两个数字的和"
```

可以更明确一点：

```typescript
description: "当用户需要做加法、求和、相加、合计两个数字时使用。只处理两个数字。"
```

乘法工具也改成：

```typescript
description: "当用户需要做乘法、相乘、计算倍数、计算两个数字的乘积时使用。只处理两个数字。"
```

schema 也加上 describe：

```typescript
schema: z.object({
  a: z.number().describe("参与计算的第一个数字"),
  b: z.number().describe("参与计算的第二个数字"),
});
```

然后 systemPrompt 写得更具体：

```typescript
systemPrompt: `
你是一个简洁的中文助手。

当问题涉及数学计算时：
- 必须使用提供的工具
- 不要自己心算
- 如果一个问题需要多步计算，请按顺序调用工具
- 最终回答只给出简洁结果和必要说明
`
```

完整思路是：

description 决定工具适用场景
schema.describe 决定参数怎么填
systemPrompt 决定整体行为规


小练习：

加第三个工具 subtract：

```typescript
const subtractTool = tool(
  async ({ a, b }) => {
    return `${a - b}`;
  },
  {
    name: "subtract",
    description: "当用户需要做减法、相减、扣除、计算差值时使用。计算 a 减 b。只处理两个数字。",
    schema: z.object({
      a: z.number().describe("被减数，也就是 a - b 里的 a"),
      b: z.number().describe("减数，也就是 a - b 里的 b"),
    }),
  }
);

```

然后测试：

```typescript
messages.push(new HumanMessage("先计算 100 - 37，再把结果乘以 3"));
```


### 小结

Agent 可控性基础
- 工具描述越清楚 —— 模型越容易选对工具
- 参数描述越清楚 —— 模型越容易填对参数
- 系统提示越明确 —— 整体行为越稳定



## 工具参数错误处理

真实项目模型可能会传错参数，比如：

`{ "a" : "100", "b": 37}`

或者漏字段：

`{ "a": 100}`


简单小练习：故意把工具 schema 改得更严格，列入要求整数：

```ts
schema: z.object({
  a: z.number().int().describe("整数 a"),
  b: z.number().int().describe("整数 b"),
});
```

然后追问：

```ts
messages.push(new HumanMessage("帮我计算 10.5 + 2.3"));
```

观察 `result.messages`



### 小结

工程原则
- schema 负责硬校验
- systemPrompt 负责行为约束
- 程序逻辑负责兜底

只靠 prompt 是不够的，如果是生产系统，还应该再程序层面检测最后答案是否来自工具结果，而不是模型自己编的。

## toolcalLimitMiddleware 限制调用次数 —— middleware 模型调用前后插逻辑

middleware 是 agent 的中间层控制器。

它可以在模型调用前后插逻辑，比如：

- 限制次数
- 重试
- 脱敏
- 审核
- 人工确认


```ts


const agent = createAgent({
  model: model,
  tools: [addTool, multiplyTool, subtractTool],
  systemPrompt: `你是一个简洁的中文助手。`,
  middleware: [
    toolCallLimitMiddleware({
      runLimit:1,
      exitBehavior:"end"
    }),
  ],
});

let messages: BaseMessage[] = [];

messages.push(new HumanMessage("先计算 23 + 19，再把结果乘以 8"));

const result = await agent.invoke({ messages });
const anwser = result.messages.at(-1)?.content?.toString() ?? "";
console.log(result);
console.log(anwser);

```

exitBehavior 行为区别：
- end —— 让 ai 自行决定结束
- error —— `agent.invoke` 抛出异常，程序接管错误
- continue —— 让 ai 继续


## 重试

### 工具调用错误重试 —— toolRetryMiddleware

场景： 
- 工具调用错误，工具内部重试
- 重试不产生新的消息

```ts


let callCount = 0;

const unstableTool = tool(
  async ({ value }) => {
    callCount += 1;
    console.log(`工具调用次数:`, callCount);

    if (callCount < 3) {
      throw new Error("模拟临时故障");
    }
    return `工具处理成功：${value}`;
  },
  {
    name: "unstable_tool",
    description: "处理一个字符串，但前两次可能临时失败。用户要求测试重试时使用",
    schema: z.object({
      value: z.string().describe("需要处理的字符串"),
    }),
  },
);

const agent = createAgent({
  model,
  tools: [unstableTool],
  systemPrompt:
    "你是一个简洁的中文助手。用户要求测试重试时，必须使用 unstable_tool。",
  middleware: [
    toolRetryMiddleware({
      maxRetries: 2,
      onFailure: "error",
      initialDelayMs: 100,
      backoffFactor: 1,
      jitter: false,
    }),
  ],
});

```

### 模型服务重试 —— modelRetryMiddleware

场景：
- 模型服务超时
- 网络临时失败

