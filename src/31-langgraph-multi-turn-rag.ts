import { Annotation, END, START, StateGraph } from "@langchain/langgraph";

import { answerPrompt, rewritePrompt } from "./rag/prompts.js";
import { chat } from "./rag/models.js";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { retrieveReleventDocsWithScore } from "./rag/retrieval.js";
import { context, type Document } from "langchain";
import { formatDocs } from "./base/models.js";
import { formatHistory, type ChatTurn } from "./rag/history.js";

// START
// -> rewrite
// -> retrieve
// -> hasdoc
// 	-> generate
// 	-> noanswer
// -> updateHistory
// END

const GraphState = Annotation.Root({
  history: Annotation<ChatTurn[]>(),
  question: Annotation<string>(),
  standAloneQuestion: Annotation<string>(),
  docs: Annotation<Document[]>(),
  answer: Annotation<string>(),
  context: Annotation<string>(),
});

enum edges {
  rewrite,
  retrieve,
  generate,
  noanswer,
  updateHistory,
}
function getEdge(edge: edges) {
  return edges[edge];
}

async function rewriteNode(state: typeof GraphState.State) {
  const chain = rewritePrompt.pipe(chat).pipe(new StringOutputParser());
  const standAloneQuestion = await chain.invoke({
    question: state.question,
    history: formatHistory(state.history),
  });
  return {
    ...state,
    standAloneQuestion,
  };
}
async function retrieveNode(state: typeof GraphState.State) {
  const relevantDocs = await retrieveReleventDocsWithScore(state.question);
  const docs = relevantDocs.map((item) => item.doc);
  return {
    ...state,
    docs,
    context: formatDocs(docs),
  };
}
function routeAfterRetrieve(state: typeof GraphState.State) {
  if (state.docs.length > 0) {
    return getEdge(edges.generate);
  }
  return getEdge(edges.noanswer);
}
async function generateNode(state: typeof GraphState.State) {
  const chain = answerPrompt.pipe(chat).pipe(new StringOutputParser());
  const answer = await chain.invoke({
    history: formatHistory(state.history),
    question: state.standAloneQuestion,
    context: state.context,
  });
  //   console.log(`generate node:`,state);

  return {
    ...state,
    answer,
  };
}
function noanswerNode(state: typeof GraphState.State) {
  return {
    ...state,
    answer: "我不知道",
  };
}

function udpateHistoryNode(state: typeof GraphState.State) {
  const history: ChatTurn[] = [
    {
      role: "user",
      content: state.question,
    },
    { role: "assistant", content: state.answer },
  ];
  return {
    ...state,
    history: state.history.concat(history),
  };
}

const graph = new StateGraph(GraphState)
  .addNode(getEdge(edges.rewrite), rewriteNode)
  .addNode(getEdge(edges.retrieve), retrieveNode)
  .addNode(getEdge(edges.generate), generateNode)
  .addNode(getEdge(edges.noanswer), noanswerNode)
  .addNode(getEdge(edges.updateHistory), udpateHistoryNode)
  .addEdge(START, getEdge(edges.rewrite))
  .addEdge(getEdge(edges.rewrite), getEdge(edges.retrieve))
  .addConditionalEdges(getEdge(edges.retrieve), routeAfterRetrieve)
  .addEdge(getEdge(edges.noanswer), getEdge(edges.updateHistory))
  .addEdge(getEdge(edges.generate), getEdge(edges.updateHistory))
  .addEdge(getEdge(edges.updateHistory), END)
  .compile();

let state: typeof GraphState.State;

async function ask(question: string) {
  state = await graph.invoke({
    question: question,
    history: state == null ? [] : state.history,
  });
  console.log(`问题:`, state.question);
  console.log(`重写问题:`, state.standAloneQuestion);
  console.log(`文档:`, state.docs.length);
  console.log(`回答:`, state.answer);
  console.log(`-----`);
  return state;
}

await ask(`Docker是什么`);
await ask(`它有什么优点`);
await ask(`今天上海天气怎么样?`);
