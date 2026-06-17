import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { chatModel, embeddingModel, ollamaHost } from "../base/env.js";

export const chat = new ChatOllama({
  baseUrl: ollamaHost,
  model: chatModel,
  temperature: 0,
  think: false,
});

export const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});
