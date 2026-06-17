import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { chatModel, embeddingModel, ollamaHost } from "./base/env.js";
import { RunnableSequence } from "@langchain/core/runnables";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import type { Document } from "langchain";

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: chatModel,
  temperature: 0,
  think: false,
});

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});

const loader = new DirectoryLoader(
  "note",
  {
    ".md": (path) => new TextLoader(path),
    ".txt": (path) => new TextLoader(path),
  },
  true,
);

const rawDocs = await loader.load();
console.log(`rawDocs.length:`,rawDocs.length);

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 300,
  chunkOverlap: 30,
});

const docs = await splitter.splitDocuments(rawDocs);



const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 2 });

const prompt = PromptTemplate.fromTemplate(`
你是严谨的中文助手。

根据下面给定的上下文回答问题。
如果上下文没有给出问题相关信息，回答"不知道"。
如果上下文中有问题相关信息，总结后回答。

上下文:
{context}

问题:
{question}

`);

function formatDocs(docs: Document[]) {
  return docs.map((doc) => doc.pageContent).join("\n\n");
}

const chain = await RunnableSequence.from([
  {
    context: async (input: { question: string }) => {
      const relaventDocs = await retriever.invoke(input.question);
	  console.log(`relavent docs:`,relaventDocs);
	  
      return formatDocs(relaventDocs);
    },
    question: (input: { question: string }) => input.question,
  },
  prompt,
  model,
  new StringOutputParser(),
]);

const result = await chain.invoke({
  question: "RAG 项目如何初始化依赖",
});

console.log(result);
