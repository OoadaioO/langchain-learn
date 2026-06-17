
import {Annotation, END, START, StateGraph} from '@langchain/langgraph'

const GraphState = Annotation.Root({
	question:Annotation<string>(),
	answer:Annotation<string>(),
})

async function answerNode(state:typeof GraphState.State){
	return {
		answer:`你问的是：${state.question}`
	}
}

const graph = new StateGraph(GraphState)
.addNode("generateAnswer",answerNode)
.addEdge(START,"generateAnswer")
.addEdge("generateAnswer",END)
.compile();
const result = await graph.invoke({
	question:"LangGraph是什么"
})
console.log(result);
