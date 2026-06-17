import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import path from "node:path";
import { chatModel, embeddingModel, ollamaHost } from "./base/env.js";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import { context, type Document } from "langchain";
import { PromptTemplate } from "@langchain/core/prompts";
import { RunnableSequence } from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

const indexDir = path.join(process.cwd(), "dist/hnswlib_index");

const maxDistance = 0.3;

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

const vectorStore = await HNSWLib.load(indexDir, embeddings);

async function retrieveRelevantDocs(question: string) {
  const results = await  vectorStore.similaritySearchWithScore(question, 4);

  return results
    .filter(([doc, score]) => score < maxDistance)
    .map(([doc]) => doc);
}

function formatDocs(docs: Document[]): string {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index + 1}: ${doc.metadata.source}\n内容:\n${doc.pageContent}`,
    )
    .join("\n\n");
}

const prompt = PromptTemplate.fromTemplate(`
你是一个严谨的中文助手

1. 只基于上下文回答问题
2. 不要使用上下文之外的知识
3. 如果上下文中没有足够的信息回答问题，必须回答"我不知道"
4. 回答中必须引用上下文中的来源编号，例如：[来源 1]
5. 如果多个来源都支持答案，可以引用多个来源

上下文:
{context}

问题:
{question}

请给出简洁、准确的中文回答：
`);


const chain = prompt.pipe(model).pipe(new StringOutputParser());



async function ask(question:string){
  const docs = await retrieveRelevantDocs(question)
  if(docs.length === 0){
    console.log(`问题：`,question);
    console.log(`回答: 我不知道`);
    return;
  }
  const context = formatDocs(docs);
  const result = await chain.invoke({
    context:context,
    question:question
  })

  console.log(`回答:`,result);
}


await ask("mac 下 docker 如何安装")

console.log(`\n--------\n`);

await ask("Docker的创始人是谁?")