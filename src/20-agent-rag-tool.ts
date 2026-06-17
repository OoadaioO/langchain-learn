import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { chatModel, embeddingModel, ollamaHost } from "./base/env.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { BaseMessage, createAgent, HumanMessage, tool } from "langchain";
import z from "zod";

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

const loader = new PDFLoader("src/assets/Docker.pdf");

const rawDocs = await loader.load();

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 300,
  chunkOverlap: 50,
});

const docs = await splitter.splitDocuments(rawDocs);

const vectorStore = await MemoryVectorStore.fromDocuments(docs, embeddings);

const retriever = vectorStore.asRetriever({ k: 2 });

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

const agent = createAgent({
  model: model,
  tools: [searchKnowledgeBaseTool],
  systemPrompt: `
你是一个严谨的中文助手。

当遇到docker相关问题时，使用 search_knowledge_base_tool 查询信息，根据查询结果回答用户问题。

工具如果返回错误，或者没有查询到结果，返回 "不知道"

非docker相关问题，返回"不知道"
`,
});

let messages: BaseMessage[] = [new HumanMessage("docker用途是什么")];
const result = await agent.invoke({
  messages,
});

console.log(result);
