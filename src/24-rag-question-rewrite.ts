import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import {
  chatModel,
  embeddingModel,
  ollamaHost,
  ragIndexDir,
} from "./base/env.js";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import path from "node:path";
import type { Document } from "langchain";

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: chatModel,
  temperature: 0,
  think: false,
});

const rewritePrompt = PromptTemplate.fromTemplate(`
你是一个问题改写助手。

请根据历史对话，把用户当前问题改写成一个可以独立理解的问题。

要求：
- 只输出改写后的问题
- 不要回答问题
- 不要解释
- 如果当前问题已经可以独立理解，原样输出

历史对话：
{history}

当前问题：
{question}
`);

const rewriteChain = rewritePrompt.pipe(model).pipe(new StringOutputParser());

const embeddings = new OllamaEmbeddings({
  baseUrl: ollamaHost,
  model: embeddingModel,
});
const vectorStore = await HNSWLib.load(ragIndexDir, embeddings);

const maxDistance = 0.3;
async function retrieveRelevantDcos(question: string) {
  const relevantDocs = await vectorStore.similaritySearchWithScore(question, 4);
  return relevantDocs
    .filter(([doc, score]) => score <= maxDistance)
    .map(([doc]) => doc);
}

const prompt = PromptTemplate.fromTemplate(`

你是一个严谨的中文回答助手。

根据下面的上下文回答用户问题。

要求：
- 只基于"上下文"回答问题
- 不要使用上下以外的知识回答问题。
- 如果上下文没有足够信息回答问题，回答“我不知道”
- 使用"上下文"中的编号标注来源，例如：[来源 1]
- 如果多个来源支持问题的答案，可以引用多个来源

上下文：
{context}

历史对话：
{history}

问题:
{question}

用简洁的，准确的语言回答用户问题。
`);

const chain = prompt.pipe(model).pipe(new StringOutputParser());

function formatDocs(docs: Document[]): string {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index + 1} :${doc.metadata.source}\n内容:${doc.pageContent}`,
    )
    .join("\n\n");
}

async function askWithRewrite(history: string, question: string) {
  const standaloneQuestion = await rewriteChain.invoke({ history, question });

  console.log(`原始问题：`,question);
  console.log(`改写问题：`,standaloneQuestion);
  
  const docs = await retrieveRelevantDcos(standaloneQuestion);

  if (docs.length === 0) {
    return "我不知道";
  }

  const context = formatDocs(docs);
  return await chain.invoke({
    context,
	history,
    question,
  });

}

const history = `
用户: Docker 是什么
助手: Docker 是一种容器化平台，可以用于打包、分发和运行应用。
`

const result =await askWithRewrite(history,"它有什么优点");

console.log(`回答:`,result);

