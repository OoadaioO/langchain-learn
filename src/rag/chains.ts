import { StringOutputParser } from "@langchain/core/output_parsers";
import { chat } from "./models.js";
import { answerPrompt, rewritePrompt } from "./prompts.js";
import type { Document } from "langchain";
import { retrieveReleventDocs, retrieveReleventDocsWithScore } from "./retrieval.js";
import type { RunnableConfig } from "@langchain/core/runnables";

export const rewriteChain = rewritePrompt.pipe(chat).pipe(new StringOutputParser());
export const answerChain = answerPrompt.pipe(chat).pipe(new StringOutputParser());

function formatDocs(docs: Document[]): string {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index + 1}：${doc.metadata.source}\n内容：${doc.pageContent}`,
    )
    .join("\n\n");
}


export async function answerWithRag(input:{
	history:string,
	question:string
},config?:RunnableConfig){
	const standaloneQuestion = await rewriteChain.invoke(input,config)
	const retrieveDocs = await retrieveReleventDocsWithScore(standaloneQuestion);

	

	const docs = retrieveDocs.map((item)=>item.doc)

	if(docs.length === 0){
		return {
			standaloneQuestion,
			answer:`我不知道`
		}
	}
	const context = formatDocs(docs);
	const answer = await answerChain.invoke({
		history:input.history,
		question:input.question,
		context
	},config)

	return {
		standaloneQuestion,
		answer
	}
}