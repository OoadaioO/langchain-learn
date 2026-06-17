import { BaseMessage, createAgent, HumanMessage } from "langchain";
import { chat } from "./rag/models.js";
import { searchKnowledgeBaseTool } from "./rag/tool.js";
import { ConsoleCallbackHandler } from "@langchain/core/tracers/console";

const agent = createAgent({
  model: chat,
  tools: [searchKnowledgeBaseTool],
  systemPrompt: `
你是一个严谨的中文文档助手。

规则：
1、主要问题涉及 Docker 或 Docker 相关概念，必须先调用 search_knowledge_base 。
2、回答只能基于工具返回内容
3、如果工具返回“没有检索到足够相关的上下文。”，回答“我不知道”
4、回答时保留工具检索返回上下文中的引用，例如：[来源 1]
5、如果问题与 Docker 无关，回答“我不知道”
	
`,
});

async function ask(question: string) {
  const messages: BaseMessage[] = [
    new HumanMessage(question),
  ];
  const result = await agent.invoke({ messages },{
	callbacks:[new ConsoleCallbackHandler()],
	tags:["local-debug","rag","agent"],
	metadata:{
		lesson:"course-38"
	}
  });
  console.log(result.messages.at(-1)?.content);
}


await ask(`Docker和虚拟机有什么区别？`)
console.log(`--------`);
await ask(`今天上海天气?`)
console.log(`--------`);
await ask(`Docker的创始人是谁？`)