import {
  ChatOllama,
  OllamaEmbeddings,
  type ChatOllamaInput,
} from "@langchain/ollama";
import { chatModel, embeddingModel, ollamaHost, ragIndexDir } from "./env.js";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import type { EmbeddingsInterface } from "@langchain/core/embeddings";
import type { Document } from "langchain";

export function createChatModel() {
  return new ChatOllama({
    baseUrl: ollamaHost,
    model: chatModel,
    think: false,
    temperature: 0,
  });
}

export function createEmbeddings() {
  return new OllamaEmbeddings({
    baseUrl: ollamaHost,
    model: embeddingModel,
  });
}



export function formatDocs(docs: Document[]) {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index + 1}：${doc.metadata.source}：\n${doc.pageContent}`,
    )
    .join("\n");
}
