import { formatDocs } from "../base/models.js";
import { answerChain, rewriteChain } from "../rag/chains.js";
import { formatHistory, type ChatTurn } from "../rag/history.js";
import { retrieveReleventDocs } from "../rag/retrieval.js";

import readline from 'node:readline/promises'
import { stdin as input,stdout as output } from "node:process";

const chatTuran: ChatTurn[] = [];

async function ask(question: string) {
  const historyText = formatHistory(chatTuran);

  const standAloneQuestion = await rewriteChain.invoke({
    question,
    history: historyText,
  });

  const docs = await retrieveReleventDocs(standAloneQuestion);

  let answer = "";

  process.stdout.write("\n助手：");

  if (docs.length == 0) {
    answer = "我不知道";
    process.stdout.write(answer + "\n");
  } else {
    const context = formatDocs(docs);

    const streams = await answerChain.stream({
      context: context,
      history: historyText,
      question: question,
    });
    for await (const chunk of streams) {
      answer += chunk;
      process.stdout.write(chunk);
    }

    process.stdout.write(answer + "\n");
  }

  chatTuran.push({
    role: "user",
    content: question,
  });
  chatTuran.push({
    role: "assistant",
    content: answer,
  });
}



const rl = readline.createInterface({input,output})

console.log(`输入问题，输入 exit 退出`);

while(true){
	const question = await rl.question("you：")
	if(question === "exit"){
		break;
	}
	await ask(question)
}
rl.close()
console.log(`退出`);

