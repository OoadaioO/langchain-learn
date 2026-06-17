import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { ollamaHost } from "./base/env.js";
import { Document } from "langchain";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";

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

// const loader = new TextLoader("src/assets/test-doc.txt");
const loader = new DirectoryLoader(
  "note",
  {
    ".md": (path) => new TextLoader(path),
  },
  true,
);

const rawDocs = await loader.load();

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 100,
});

const docs = await splitter.splitDocuments(rawDocs);

const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 3 });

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
  docs
    .map((doc, index) => `文档片段 ${index + 1} \n${doc.pageContent}`)
    .join("\n\n");

const chain = RunnableSequence.from([
  {
    context: async (input: { question: string }) => {
      const releventDocs = await retriever.invoke(input.question);
      console.log(
        `检索结果:`,
        releventDocs.map((doc) => ({
          source: doc.metadata.source,
          content: doc.pageContent.slice(0, 100),
        })),
      );

      return formatDocs(releventDocs);
    },
    question: (input: { question: string }) => input.question,
  },
  prompt,
  model,
  new StringOutputParser(),
]);

const result = await chain.invoke({
  question: "LangChain 调用模型示范",
});

console.log(result);
