# LangGraph

LangGraph 的核心 —— 用图来组织多步骤流程

## 核心概念

<font color="cyan">State</font>： 整个流程的共享数据

- 数据在 graph 中流转，通过 `Annotation.Root()` 定义

	question

	ansswer


<font color="cyan">Node</font>：处理 state 的一个步骤

- node 是一个输入状态的函数，返回更新后的状态数据

	rewrite node

	retrieve node

	generate node


<font color="cyan">Edge</font>：步骤之间的连接

- 使用 StateGraph.addEdge(nodeA,nodeB) 连接

	START -> nodeA -> nodeB -> END

<font color="cyan">Graph</font>：把多个 node 和 edge 编排起来

- StateGraph

```ts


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

```

> ⚠️ 注意： node 名称不应该和 state 字段名重复


**LangChain vs NodeGraph**

- LangChain chain 更像是流水线：

	A -> B -> C

- LangGraph 可以表达复杂流程

  A -> B -> 条件判断 -> C 或 D 


  