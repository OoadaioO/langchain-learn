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
console.log(`rawDocs.length:`, rawDocs.length);

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 100,
});

const docs = await splitter.splitDocuments(rawDocs);

// console.log(`切分后片段数：`, docs.length);

// console.log(
//   docs.map((doc, index) => ({
//     index,
//     source: doc.metadata.source,
//     content: doc.pageContent.slice(0, 120),
//   })),
// );

const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 2 });

const prompt = PromptTemplate.fromTemplate(`
你是严谨的中文助手。

根据下面给定的上下文回答问题。
如果上下文没有给出问题相关信息，回答"不知道"。
如果上下文中有问题相关信息，总结后回答。
回答时，必须引用上下文中给出的来源编号，比如: [来源 1]

上下文:
{context}

问题:
{question}

`);

function formatDocs(docs: Document[]) {
  return docs.map((doc,index) => `来源 ${index + 1}: ${doc.metadata.source}\n内容:\n ${doc.pageContent}`).join("\n\n");
}

const chain = await RunnableSequence.from([
  {
    context: async (input: { question: string }) => {
      const relaventDocs = await retriever.invoke(input.question);
      console.log(`relavent docs:`,relaventDocs.length);
      console.log(
        relaventDocs.map((doc,index)=>({
          index:index+1,
          source:doc.metadata.source,
          content:doc.pageContent.slice(0,100)
        }))
      );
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
