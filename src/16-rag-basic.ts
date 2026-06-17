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

const docs = await splitter.splitDocuments(rawDocs);

const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 2 });

const prompt = PromptTemplate.fromTemplate(`
你是一个严谨的中文助手。

你必须只基于“上下文”回答问题。
不要使用上下文之外的知识。
如果上下文中包含答案，请直接总结上下文。
如果上下文没有答案，才回答“我不知道”。

上下文：
{context}


问题：
{question}
`);

const formatDocs = (docs: Document[]) =>
  docs.map((doc) => doc.pageContent).join("\n\n");

const chain = RunnableSequence.from([
  {
    context: async (input: { question: string }) => {
      const releventDocs = await retriever.invoke(input.question);
      const context = formatDocs(releventDocs);
      console.log(`检索上下文：`, context);

      return context;
    },
    question: (input: { question: string }) => input.question,
  },
  prompt,
  model,
  new StringOutputParser(),
]);

const result = await chain.invoke({
  question: "Agent 是什么?",
});

console.log(result);
