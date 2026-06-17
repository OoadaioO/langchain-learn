import { PromptTemplate } from "@langchain/core/prompts";
import { chat } from "./rag/models.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { retrieveReleventDocs } from "./rag/retrieval.js";
import { answerChain } from "./rag/chains.js";
import { formatDocs } from "./base/models.js";
import type { IterableReadableStream } from "@langchain/core/utils/stream";

async function print(stream: IterableReadableStream<string>) {
  for await (const chunk of stream) {
    process.stdout.write(chunk);
  }
  process.stdout.write("\n");
}

async function simpleStream() {
  const prompt = PromptTemplate.fromTemplate(`
你是一个简洁的中文助手。
	
回答用户问题：
{question}	

`);

  const chain = prompt.pipe(chat).pipe(new StringOutputParser());

  const stream = await chain.stream({ question: `Docker 是什么` });

  await print(stream);
}

async function streamWithRelevantDocs() {
  const question = `Docker 是什么`;

  const docs = await retrieveReleventDocs(question);

  const stream = await answerChain.stream({
    question: question,
    history: [],
    context: formatDocs(docs),
  });
  print(stream);
}

await streamWithRelevantDocs();
