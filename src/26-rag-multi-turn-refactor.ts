import { answerWithRag } from "./rag/chains.js";
import { formatHistory, type ChatTurn } from "./rag/history.js";

const chatHistory:ChatTurn[] = []

async function ask(question:string){
	const history = formatHistory(chatHistory)

	const result = await answerWithRag({
		history,
		question
	})

	console.log(`原始问题：`,question);
	console.log(`改写问题：`,result.standaloneQuestion);
	console.log(`回答：`,result.answer);
	
	chatHistory.push({role:"user",content:question})
	chatHistory.push({role:"assistant",content:result.answer})
	
}


await ask("Docker 是什么?")
await ask("它有什么优点?")
await ask("那它和虚拟机有什么区别 ?")