import { OllamaEmbeddings } from "@langchain/ollama";
import { embeddingModel, ollamaHost } from "./base/env.js";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import path from "path";

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});


const directory = path.join(process.cwd(),"dist/hnswlib_index");

const vectorStore = await HNSWLib.load(directory, embeddings);

const result = await vectorStore.similaritySearch("docker是什么", 2);

console.log(result);
