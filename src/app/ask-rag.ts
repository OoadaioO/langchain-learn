import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { ragConfig } from "../rag/config.js";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { createVectorStore } from "../rag/vector-store.js";
import { retrieveReleventDocs } from "../rag/retrieval.js";
import { formatDocs } from "../base/models.js";
import { answerWithRag } from "../rag/chains.js";
import { formatHistory, type ChatTurn } from "../rag/history.js";
import { ConsoleCallbackHandler } from "@langchain/core/tracers/console";

// question -> rag retrieve -> answer

const chatHistory: ChatTurn[] = [];

async function ask(question: string) {
  const historyText = formatHistory(chatHistory);

  const result = await answerWithRag(
    {
      question: question,
      history: historyText,
    },
    {
      callbacks: [new ConsoleCallbackHandler()],
      tags: ["rag", "direct"],
      metadata: {
        app: "ask-rag",
      },
    },
  );

  console.log(`问题：`, question);
  console.log(`改写问题：`, result.standaloneQuestion);
  console.log(`回答：`, result.answer);

  chatHistory.push({
    role: "user",
    content: question,
  });

  chatHistory.push({
    role: "assistant",
    content: result.answer,
  });
}

await ask(`Docker 是什么`);
await ask(`它和虚拟机有什么区别`);
await ask(`今天上海天气 `);
