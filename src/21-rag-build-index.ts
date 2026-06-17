import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import { OllamaEmbeddings } from "@langchain/ollama";
import { embeddingModel, ollamaHost } from "./base/env.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import path from "node:path";

import fs from "node:fs/promises"

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});

const loader = new PDFLoader("src/assets/Docker.pdf");

const rawDocs = await loader.load();

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 600,
  chunkOverlap: 100,
});

const docs = await splitter.splitDocuments(rawDocs);

const vectorStore = await HNSWLib.fromDocuments(docs, embeddings);

const relevantDocs = await vectorStore.similaritySearch("docker是什么", 2);
console.log(relevantDocs);

const directory = path.join(process.cwd(), "dist/hnswlib_index");

await fs.rm(
  directory,
  {
    recursive: true,
    force: true,
  }
);

await vectorStore.save(directory);
console.log("索引已保存:", directory);
