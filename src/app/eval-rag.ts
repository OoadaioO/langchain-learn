import { answerWithRag } from "../rag/chains.js"
import { formatHistory } from "../rag/history.js"

type EvalCase ={
	id:string,
	question:string,
	expected:string,
	keywords?:string[]
}

const evalCases:EvalCase[]=[
	{
		id:"docker-basic",
		question:"Docker 是什么",
		expected:"answer",
		keywords:["Docker","容器"]
	},
	{
		id:"docker-vm",
		question:"Docker 和 虚拟机的区别是什么",
		expected:"answer",
		keywords:["Docker","虚拟机"]
	},{
		id:"weather",
		question:"今天上海天气怎么样",
		expected:"unknown",
	}
]

let passCount = 0;

for(const item of evalCases){
	const result = await answerWithRag({
		question:item.question,
		history:formatHistory([])
	})
	const answer = result.answer

	const isUnknown = answer.includes("我不知道")

	const expectionPass = item.expected === "unknown" ? isUnknown:!isUnknown

	const keywordsPass = item.keywords == null ? true:item.keywords.some((key) =>answer.includes(key))

	const passed = expectionPass && keywordsPass

	if(passed){
		passCount++
	}

	console.log({
		id:item.id,
		question:item.question,
		expected:item.expected,
		standaloneQuestion:result.standaloneQuestion,
		answer,
		passed
	});
	
}

console.log(`通过：${passCount}/${evalCases.length}`);
