import type { Document } from "langchain";
import { loadVectorStore } from "./vector-store.js";
import { ragConfig } from "./config.js";
import type { DocumentInterface } from "@langchain/core/documents";

export async function retrieveReleventDocs(
  question: string,
): Promise<Document[]> {
  const vectorStore = await loadVectorStore();

  const results = await vectorStore.similaritySearchWithScore(
    question,
    ragConfig.searchK,
  );

  return results
    .filter(([doc, score]) => score < ragConfig.maxDistance)
    .map(([doc, score]) => doc);
}

export async function retrieveReleventDocsWithScore(
  question: string,
): Promise<{ doc: DocumentInterface; score: number; accepted: boolean }[]> {
  const vectorStore = await loadVectorStore();

  const results = await vectorStore.similaritySearchWithScore(
    question,
    ragConfig.searchK,
  );

  // console.log(
  //   `question:${question}\nretrive relevent docs:\n`,
  //   results.map(([doc, score]) => ({
  //     content: doc.pageContent.slice(0, 100),
  //     score,
  //   })),
  // );

  return results.map(([doc, score]) => ({
    doc,
    score,
    accepted: score < ragConfig.maxDistance,
  }));
}
