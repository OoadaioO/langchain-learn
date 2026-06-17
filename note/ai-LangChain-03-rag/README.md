# RAG

> 我有一本书，模型没有读过，但是我想问 ai 这本书里面的问题，怎么办？
>
> 把书给 ai，让 ai 回答问题的时候，查一下内容就行了。

RAG —— Retrieval-Augmented Generation,核心思想：

先检索资料，再让模型基于资料回答。


解决问题：当模型不知道私有文档、项目说明、业务规则时，先把相关内容找出来，再塞给模型。


## RAG 基础概念

一个最小的 RAG 流程有 5 步：

文档 -> 切分 -> 向量化 -> 检索 -> 生成回答。


1. 文档 —— 比如一段 Markdown、PDF、网页内容、数据库记录
2. 切分 —— 不要把整篇文章一次性塞给模型，而是切成小块
   - 模型上下文有限
   - 检索时需要找到相关的最小片段
   - 小块比整篇文章更容易匹配。
3. 向量化 —— 把文本变成向量，也就是一串数字。相似语义的文本，向量距离更近
4. 检索 —— 用户提问时，也把问题向量化，然后找到最相似的文档片段
5. 生成回答 —— 把检索到的片段放进 prompt，再让模型回答

	```
	请只基于以下上下文回答：
	{retrievied_context}

	问题:
	{question}
	```

RAG 和 普通回答的区别

- 普通问答： question -> model -> answer
- RAG： question -> retriever -> context -> model -> answer


需要用到

- RecursiveCharacterTextSplitter: 切分文档
- OllamaEmbeddings：用 Ollama 做向量化
- MemoryVectorStore: 内存向量库，适合学习
- ChatOllama: 生成答案


## 准备

```shell
ollama pull bge-m3 # 使用 bge-m3 作为闲逛模型

# rag 相关依赖安装
npm install @langchain/textsplitters @langchain/classic
```

## 简单调用

```ts

import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { ollamaHost } from "./base/env.js";
import { Document } from "langchain";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: "gemma4:e4b",
  temperature: 0,
  think: false,
});

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: "bge-m3",
});

// 文档
const rawDocs = [
  new Document({
    pageContent:
      "LangChain 是一个用于构建 LLM 应用的框架。它可以把模型、提示词、工具、检索器组合成应用流程。",
    metadata: { source: "langchain-intro" },
  }),
  new Document({
    pageContent:
      "RAG 的核心流程是先检索相关资料，再把资料作为上下文交给模型生成回答",
    metadata: { source: "rag-intro" },
  }),
  new Document({
    pageContent:
      "Agent 可以根据用户问题自动选择工具，并在工具结果基础上继续生成最终回答。",
    metadata: { source: "agent-intro" },
  }),
];

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 80,
  chunkOverlap: 10,
});

// 文档分割
const docs = await splitter.splitDocuments(rawDocs);

// 向量化
const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 2 });

const prompt = PromptTemplate.fromTemplate(`
你是一个严谨的中文助手。

请只基于下面的上下文回答问题。
如果上下文没有相关信息，就回答“我不知道”。

上下文：{context}
问题：{question}
`);

const formatDocs = (docs: Document[]) =>
  docs.map((doc) => doc.pageContent).join("\n\n");

const chain = RunnableSequence.from([
  {
    context:async(input:{question:string}) =>{
		// 检索文档
		const releventDocs = await retriever.invoke(input.question)
		return formatDocs(releventDocs)
	},
	question:(input:{question:string}) => input.question
  },
  prompt,
  model,
  new StringOutputParser()
]);

const result = await chain.invoke({
	question:"RAG 的核心流程是什么？"
})

console.log(result);


```


Document
- pageContent: 内容信息
- metadata: 用于描述正文的附属信息

	e.g : metadata: { author: "Harrison", chapter: 3, source: "official_doc.pdf" }

  - 用于溯源和可解释性
  - 预过滤
  - 丰富上下文
  - 运行与调试


RecursiveCharacterTextSplitter
- chunksize: 分块大小 —— 决定使用多少个字符分成一块
- chunkOverlap: 重叠内容 —— 决定重叠的内容


Runnable —— 标准化接口协议，实现了该接口的对象，可以被调用、组合、传输数据。

chain 流程

```ini

输入 (question)  
    ↓
【第1步：自定义数据映射】
    并行处理：
    1. 用 retriever 检索相关文档，并格式化为 context 字符串
    2. 取出原始的 question
    输出 → { context: "文档内容", question: "RAG..." }
    ↓
【第2步：prompt 模板】
    接收 { context, question }，渲染成完整的系统提示词字符串
    输出 → "你是一个严谨的助手... 上下文：..."
    ↓
【第3步：model (ChatOllama)】
    接收提示词字符串，调用大模型生成回答
    输出 → AIMessage 对象
    ↓
【第4步：StringOutputParser】
    接收 AIMessage，提取出其中的文本内容
    输出 → "RAG 的核心流程是..."

```

## 文档加载

```ts


const loader = new TextLoader("src/assets/test-doc.txt");
const rawDocs = await loader.load();

```


## 目录加载

```ts

const loader = new DirectoryLoader(
  "note",
  {
    ".md": (path) => new TextLoader(path),
    ".txt": (path) => new TextLoader(path),
  },
  true,
);

const rawDocs = await loader.load();
```

## 参数说明

**RecursiveCharacterTextSplitter**

- chunkSize —— 控制分块大小
  - 小 -> 片段精确，上下文少
  - 大 -> 上下文多，但是可能混入无关内容
- chunkOverlap —— 控制相邻片段之间重复保留的长度
  - 小 -> 更省空间，但容易把一句话截断
  - 大 -> 连贯性好，但重复内容多


**MemoryVectorStore.asRetriever**

- k —— 控制返回的索引片段数量


## RAG Tool 

> RAG tool的本质，是将 RAG 查询转换成 tool 供模型调用


```ts
const searchKnowledgeBaseTool = tool(
  async ({ question }) => {
    const relevantDocs = await retriever.invoke(question);
    console.log(`relavent docs length:`, relevantDocs.length);

    return relevantDocs
      .map(
        (doc, index) =>
          `来源 ${index + 1}:${doc.metadata.source}\n内容:${doc.pageContent}`,
      )
      .join("\n\n");
  },
  {
    name: "search_knowledge_base_tool",
    description: "遇到docker相关问题，使用该工具查询",
    schema: z.object({
      question: z.string().describe("问题描述"),
    }),
  },
);
```

## RAG 数据库

常用数据库方案

- MemoryVectorStore：学习和临时实验
- HNSWLib （Hierarchical Navigable Small World）：本地持久化向量库，适合小型本地项目
- Chroma：本地或服务化向量数据库 —— 适合快速原型
- Qdrant / Milvus / Weaviate：更偏生产服务化向量数据库


HNSMLib 索引保存：

```ts
const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});

const loader = new PDFLoader("src/assets/Docker.pdf");

const rawDocs = await loader.load();

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 300,
  chunkOverlap: 60,
});

const docs = await splitter.splitDocuments(rawDocs);

const vectorStore = await HNSWLib.fromDocuments(docs, embeddings);

const relevantDocs = await vectorStore.similaritySearch(
	"docker是什么",
	2,
)
console.log(relevantDocs);

const directory = path.join(process.cwd(),"dist/hnswlib_index");
await vectorStore.save(directory)
console.log("索引已保存:", directory);

```
HNSWLib 索引加载

```ts

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});


const directory = path.join(process.cwd(),"dist/hnswlib_index");

const vectorStore = await HNSWLib.load(directory, embeddings);

const result = await vectorStore.similaritySearch("docker是什么", 2);

console.log(result);

```

完全重建索引 —— 保存前删除

```ts

const directory = path.join(process.cwd(), "dist/hnswlib_index");

await fs.rm(
  directory,
  {
    recursive: true,
    force: true,
  }
);
await vectorStore.save(directory);

```

部分重建索引 —— 无需删除

```ts

// 追加新文档（会增量更新索引）
await vectorStore.addDocuments(newDocs);

// 保存覆盖
await vectorStore.save(directory);

```

## RAG 限制问题相关性

不同的数据库 score 计分值不一样

```ts

const queryDocs = await vectorStore.similaritySearchWithScore("今天上海天气怎么样", 2);

const maxDistance = 0.8
const resultDocs = queryDocs.filter((_,score)=>score <= maxDistance).map(([doc])=>doc);

console.log(resultDocs);
```

- score 分数越低，相关性越强
- 需要实际测试获取



## RAG 问题改写

rag无法直接获取基于历史的问题

e.g：

1. docker 是什么？
2. 它的优点是什么


这种场景下需要改写问题：

```ts


const rewritePrompt = PromptTemplate.fromTemplate(`
你是一个问题改写助手。

请根据历史对话，把用户当前问题改写成一个可以独立理解的问题。

要求：
- 只输出改写后的问题
- 不要回答问题
- 不要解释
- 如果当前问题已经可以独立理解，原样输出

历史对话：
{history}

当前问题：
{question}
`);

const rewriteChain = rewritePrompt.pipe(model).pipe(new StringOutputParser());

const history = `
用户：Docker 是什么
助手：Docker 是一种容器化平台，可以用于打包、分发和运行应用
`;

const standaloneQuestion = await rewriteChain.invoke({
  history,
  question: "它有什么优点",
});

console.log(`改写后的问题: `, standaloneQuestion);

```

普通 RAG 流程：

question -> retrieve -> question

带问题改写的 RAG：
history + follow-up question -> standalone question -> retrieve -> answer


## RAG 多轮对话

用户问题 -> RAG 回答 -> 保存历史

用户追问 -> 基于历史改写问题 -> RAG 回答 -> 再保存历史


历史的作用：

- 帮助改写追问
- 帮助最终回答保持对话连贯

## RAG 检测

RAG 出错的情况
- RAG 检索失败
- RAG 检索成功，阈值过高
- 提供了正确的上下文，模型回答出错


## RAG Agent 调用

- RAG chain 是固定流程
- RAG tool 是一种能力
- Agent 决定什么时候使用这种能力


## 调试

### Langsmith 调试

1. 注册账号
2. 创建项目
3. 安装sdk
4. 代码配置

```ini
export LANGSMITH_TRACING=true # 开启追踪
export LANGSMITH_ENDPOINT=https://api.smith.langchain.com # 指定域名
export LANGSMITH_API_KEY=<api_key> # 指定api key
export LANGSMITH_PROJECT="test" # 指定项目
```

```ts
async function ask(question: string) {
  const messages: BaseMessage[] = [
    new HumanMessage(question),
  ];
  const result = await agent.invoke({ messages },{
	runName:"docker-rag-agent-test", // 指定追踪记录
	tags:["local-debug","rag","agent"],
	metadata:{
		lesson:"course-38",
		index:"hnswlib"
	}
  });
  console.log(result.messages.at(-1)?.content);
}

```


### 本地日志输出

```ts

async function ask(question: string) {
  const messages: BaseMessage[] = [
    new HumanMessage(question),
  ];
  const result = await agent.invoke({ messages },{
	callbacks:[new ConsoleCallbackHandler()], // 控制台日志输出
	tags:["local-debug","rag","agent"],
	metadata:{
		lesson:"course-38"
	}
  });
  console.log(result.messages.at(-1)?.content);
}
```