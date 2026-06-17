import path from "node:path";
import { ragConfig } from "./config.js";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import { embeddings } from "./models.js";
import type { Document } from "langchain";


export async function createVectorStore(splitDocs: Document[]) {
  return await HNSWLib.fromDocuments(splitDocs, embeddings);
}

export async function loadVectorStore() {
  const indexDir = path.join(process.cwd(), ragConfig.indexDir);
  // console.log(`load vectore store:`,indexDir);
  

  return HNSWLib.load(indexDir, embeddings);
}
