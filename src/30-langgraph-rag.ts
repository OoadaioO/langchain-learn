// START -> retrieve -> hasDocs?
// 							-> generate -> END
// 							-> noanswer -> END

import {
  Annotation,
  END,
  START,
  StateGraph,
} from "@langchain/langgraph";
import { Document } from "langchain";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { chat } from "./rag/models.js";
import { retrieveReleventDocs } from "./rag/retrieval.js";

// START -> retrieve -> hasDocs ?
// 				  -> generate -> END
// 				  -> noanswer -> END

const RagState = Annotation.Root({
  question: Annotation<string>(),
  docs: Annotation<Document[]>(),
  context: Annotation<string>(),
  answer: Annotation<string>(),
});

enum edges {
  retrieve,
  generate,
  noanswer,
}



function formatDocs(docs: Document[]) {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index}:${doc.metadata.source}\n内容${doc.pageContent}`,
    )
    .join("\n");
}

async function retrieveNode(state: typeof RagState.State) {
  const docs = await retrieveReleventDocs(state.question)
  return {
    docs:docs,
	context:formatDocs(docs)

  };
}

const prompt = PromptTemplate.fromTemplate(`
你是一个严谨的中文助手。

根据下面提供的上下文回答用户问题。

要求：
- 只用上下文提供的信息回答问题。
- 不要使用"上下文"之外的知识回答问题。
- 如果上下文提供的信息不足以回答问题，回答“我不知道”
- 使用上下文提供的来源标注来源，例如[来源 1]
- 如果多个来源支持答案，标注多个来源

上下文：
{context}

问题：
{question}

`);

const answerChain = prompt.pipe(chat).pipe(new StringOutputParser());

async function generateNode(state: typeof RagState.State) {
  const answer = await answerChain.invoke({
    question: state.question,
    context: state.context,
  });

  return {
    answer,
  };
}
async function noAnswerNode(state: typeof RagState.State) {
  return {
    answer: `我不知道`,
  };
}

async function routeAfterRetrieve(state: typeof RagState.State) {
  if (state.docs.length === 0) {
    return edges.noanswer.toString();
  }
  return edges.generate.toString();
}

console.log(`enum:${edges[edges.retrieve]}`);


const graph = new StateGraph(RagState)
  .addNode(edges.retrieve.toString(), retrieveNode)
  .addNode(edges.generate.toString(), generateNode)
  .addNode(edges.noanswer.toString(), noAnswerNode)
  .addEdge(START, edges.retrieve.toString())
  .addConditionalEdges(edges.retrieve.toString(), routeAfterRetrieve)
  .addEdge(edges.noanswer.toString(), END)
  .addEdge(edges.generate.toString(), END)
  .compile();

const result1 = await graph.invoke({
  question: "Docker 是什么",
});

console.log(`question：`, result1.question);
console.log(`anwser：`, result1.answer);

console.log(`------------`);


const result2 = await graph.invoke({
	question:"今天上海的天气？"
})
console.log(`question：`,result2.question);
console.log(`answer`,result2.answer);
