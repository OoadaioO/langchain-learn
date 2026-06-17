import { BaseMessage, createAgent, HumanMessage } from "langchain";
import type { ChatTurn } from "../rag/history.js";
import { chat } from "../rag/models.js";
import { searchKnowledgeBaseTool } from "../rag/tool.js";
import { ConsoleCallbackHandler } from "@langchain/core/tracers/console";

async function askAgent(question: string) {
  const agent = createAgent({
    model: chat,
    tools: [searchKnowledgeBaseTool],
    systemPrompt: `
你是一个严谨的智能助理。

要求：
- 当用户问 Docker 相关信息时，使用 search_knowledge_base 检索信息
- 使用工具检索的信息回答问题
- 如果检索的信息不足以回答问题，回答“我不知道”

`,
  });

  let messages: BaseMessage[] = [new HumanMessage(question)];

  const result = await agent.invoke(
    {
      messages,
    },
    {
      callbacks: [new ConsoleCallbackHandler()],
      tags: ["rag", "agent"],
      metadata: {
        app: "ask-agent",
      },
    },
  );

  console.log(result.messages.at(-1)?.content);
}

await askAgent("Docker 和 虚拟机有什么区别");
