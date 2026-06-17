import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Command } from "commander";
import path from "node:path";
import { ragConfig } from "../rag/config.js";
import { HNSWLib } from "@langchain/community/vectorstores/hnswlib";
import { embeddings } from "../rag/models.js";
import { ChatOllama, Ollama } from "@langchain/ollama";
import { chatModel, ollamaHost } from "../base/env.js";
import { HumanMessage } from "langchain";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";

import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import type { Runnable } from "@langchain/core/runnables";

const program = new Command();

program.version("1.0.0").description("code agent");

program.option("-d,--debug", "debug").option("-s,--stream", "stream mode");

program
  .command("rag")
  .option("-f,--file <file>", "input file", "src/assets/Docker.pdf")
  .option("-o,--output <name>", "index save dir name", "dist/hnswlib_index")
  .option("--chunk-size", "chunk size", parseInt, 600)
  .option("--chunk-overlap", "chunk overlap", parseInt, 100)
  .action(async (options) => {
    const file = options.file.startsWith("/")
      ? options.file
      : path.join(process.cwd(), options.file);

    if (program.opts().debug) {
      console.log(`load file:`, file);
    }

    const loader = new PDFLoader(file);

    const rawDocs = await loader.load();
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: options.chunkSize,
      chunkOverlap: options.chunkOverlap,
    });

    const docs = await splitter.splitDocuments(rawDocs);

    const vectorStore = await HNSWLib.fromDocuments(docs, embeddings);

    const output = options.output.startsWith("/")
      ? options.output
      : path.join(process.cwd(), options.output);

    await vectorStore.save(output);
    if (program.opts().debug) {
      console.log(`docs:${docs.length}`);
      console.log(`save index to: ${output}`);
    }
  });

const model = new ChatOllama({
  baseUrl: ollamaHost,
  model: chatModel,
  temperature: 0,
  think: false,
});

const prompt = PromptTemplate.fromTemplate(
  `你是一个简洁的中文助手。 回答用户问题: {question}`,
);
// const chain = prompt.pipe(model).pipe(new StringOutputParser());

let chain:Runnable;

async function askStream(question: string) {
  const streams = await chain.stream({ question });
  for await (const chunk of streams) {
    process.stdout.write(chunk);
  }
  output.write("\n");
}
async function askSync(question: string) {
  const answer = await chain.invoke({ question });
  process.stdout.write(answer);
  output.write("\n");
}

async function ask(question: string, stream: boolean) {
  stream ? await askStream(question) : await askSync(question);
}

program
  .command("ask")
  .option("-q,--question", "question,empty with loop", "")
  .option("-s,--stream", "stream mode")
  .option(
    "-e,--env <key=value>",
    "environment variable",
    (value: string, previous: Record<string, string> = {}) => {
      const [key, ...rest] = value.split("=");
      const val = rest.join("=");
      previous[key || "unkown"] = val;
      return previous;
    },
    {},
  )
  .action(async (options:{env:Record<string,string>,question:string,stream:boolean}) => {

	Object.entries(options.env).forEach(([key,value])=>{
		process.env[key] = value;
	})
	
	const model = new ChatOllama({
		baseUrl:process.env[`OLLAMA_HOST`] || ollamaHost,
		model:process.env[`CHAT_MODEL`] || chatModel,
		temperature:0,
		think:false
	})

	chain = prompt.pipe(model).pipe(new StringOutputParser())

	

    if (options.question) {
      await ask(options.question, options.stream);
    } else {
      const rl = createInterface({ input, output });
      while (true) {
        const question = await rl.question("you:");
        if (question === "exit") {
          break;
        }
        await ask(question, options.stream);
      }
      rl.close();
    }
  });

program.parse();

if (!process.argv.slice(2).length) {
  program.outputHelp();
}
