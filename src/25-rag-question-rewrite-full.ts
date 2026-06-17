import { PromptTemplate } from "@langchain/core/prompts";
import {
  createChatModel,
  formatDocs,
} from "./base/models.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { retrieveReleventDocs } from "./rag/retrieval.js";
import { loadVectorStore } from "./rag/vector-store.js";

type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

const chatHistory: ChatTurn[] = [];

function formatHistory(history: ChatTurn[]): string {
  if (history.length === 0) {
    return "无";
  }
  return history
    .map(
      (item) => `${item.role === "user" ? "用户" : "助手"} : ${item.content}`,
    )
    .join("\n");
}

const rewritePrompt = PromptTemplate.fromTemplate(`

你是一个问题重写助手。

请根据历史对话，把用户当前问题改写成可以独立处理的问题。

要求：
- 只输出修改后的问题
- 不要回答问题
- 不要解释
- 如果当前问题可以独立处理，原样输出当前问题

历史对话：
{history}

当前问题：
{question}
`);

const chatPrompt = PromptTemplate.fromTemplate(`

你是一个严谨的中文助手。

根据提供的上下文回答问题。

要求：
- 只根据提供的上下文回答问题
- 不要使用“上下文”以外的知识
- 如果上下文提供的信息不足以回答问题，回复“我不知道”
- 使用上下文中的来源进行标注，例如：[来源 1]
- 如果多个来源支持答案，来源可以标注多个

上下文：
{context}

历史对话：
{history}

问题：
{question}
	
`);

const model = createChatModel();
const rewriteChain = rewritePrompt.pipe(model).pipe(new StringOutputParser());
const chatChain = chatPrompt.pipe(model).pipe(new StringOutputParser());
const vectorStore = await loadVectorStore();

async function ask(question: string) {
  const history = formatHistory(chatHistory);

  const standaloneQuestion = await rewriteChain.invoke({
    history,
    question,
  });

  console.log(`原始问题：`, question);
  console.log(`改写问题：`, standaloneQuestion);

  const docs = await retrieveReleventDocs(standaloneQuestion);

  let answer: string;

  if (docs.length === 0) {
    answer = "我不知道";
  } else {
    const context = formatDocs(docs);
    answer = await chatChain.invoke({
      context,
      history,
      question: standaloneQuestion,
    });
  }

  chatHistory.push({
    role: "user",
    content: question,
  });
  chatHistory.push({
    role: "assistant",
    content: answer,
  });

  console.log(`回答:`,answer);
  
}


await ask(`Docker 是什么?`)

console.log(`\n ---- \n`);

await ask("它有什么优点?")
console.log(`\n ---- \n`);

await ask(`它和虚拟机有什么区别?`)

console.log(`\n --- chatHistory ---\n`);

console.log(chatHistory);

