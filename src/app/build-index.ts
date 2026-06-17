import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { ragConfig } from "../rag/config.js";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import { embeddings } from "../rag/models.js";
import path from "node:path";
import * as fs from "fs/promises";
import { DirectoryLoader } from "@langchain/classic/document_loaders/fs/directory";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";

async function buildIndex(inputpath: string, outputpath: string) {
  const pdfLoader = new PDFLoader(path.join(process.cwd(), inputpath));
  const loader = new DirectoryLoader(
    "note",
    {
      ".md": (path) => new TextLoader(path),
    },
    true,
  );

  const rawDocs = [
	...(await loader.load()), 
	...(await pdfLoader.load())
];

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: ragConfig.chunkSize,
    chunkOverlap: ragConfig.chunkOverlap,
  });
  const docs = await splitter.splitDocuments(rawDocs);
  const vectorStore = await HNSWLib.fromDocuments(docs, embeddings);

  const directory = path.join(process.cwd(), outputpath);

  await fs.rm(directory, {
    recursive: true,
    force: true,
  });

  vectorStore.save(directory);
  console.log(`索引已保存：`, directory);
  console.log(`原始文档数：`, rawDocs.length);
  console.log(`切分片段数：`, docs.length);
}

await buildIndex(ragConfig.ragFilePath, ragConfig.indexDir);
