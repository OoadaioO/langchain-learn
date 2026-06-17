import readline from "node:readline/promises";

import { stdin as input, stdout as output } from "node:process";
import { formatHistory, type ChatTurn } from "../rag/history.js";
import { answerWithRag } from "../rag/chains.js";
import { ConsoleCallbackHandler } from "@langchain/core/tracers/console";

const rl = readline.createInterface({ input, output });

const chatHistory: ChatTurn[] = [];

console.log(`本地问答助手已经启动，输入 exit 退出。`);

while (true) {
  const question = await rl.question("\nyou:");

  if (question.trim().toLocaleLowerCase() === "exit") {
    break;
  }
  const historyText = formatHistory(chatHistory);

  const result = await answerWithRag(
    {
      history: historyText,
      question,
    },
    {
    //   callbacks: [new ConsoleCallbackHandler()],
      tags: ["rag", "cli"],
      metadata: {
        app: "chat-cli",
      },
    },
  );

  console.log(`\n助手：`, result.answer);
  console.log(`\n改写问题：`, result.standaloneQuestion);

  chatHistory.push({
    role: "user",
    content: question,
  });
  chatHistory.push({
    role: "assistant",
    content: result.answer,
  });
}

rl.close();
console.log(`已退出.`);
