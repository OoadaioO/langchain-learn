import { retrieveReleventDocsWithScore } from "./rag/retrieval.js"

const testCases = [
	{
		question:"Docker 是什么",
		expected:"should_answer"
	},
	{
		question:"Docker. 和虚拟机有什么区别",
		excepted:"should_answer"
	},
	{
		question:"今天上海天气怎么样",
		expected:"should_not_answer"
	}
]

for(const testCase of testCases){
	const results = await retrieveReleventDocsWithScore(testCase.question);
	console.log(`\n问题：`,testCase.question);
	console.log("预期：",testCase.expected);

	console.log(`检索`,results.map(({doc,score,accepted})=>({
		score,
		accepted,
		source:doc.metadata.source,
		preview:doc.pageContent.slice(0,80)
	})));
	
}