import { tool, type Document } from "langchain";
import z from "zod";
import { retrieveReleventDocs } from "./retrieval.js";

function formatDocs(docs: Document[]): string {
  return docs
    .map(
      (doc, index) =>
        `来源 ${index + 1}：${doc.metadata.source}\n内容：${doc.pageContent}`,
    )
    .join("\n");
}

export const searchKnowledgeBaseTool = tool(
  async ({ question }) => {
    
    const docs = await retrieveReleventDocs(question);
    if (docs.length === 0) {
      return "没有检索到足够相关的上下文";
    }
    return formatDocs(docs);
  },
  {
    name: "search_knowledge_base",
    description:
      "当用户询问 Docker 相关知识时使用，包括是什么、历史、用途、创始人、容器、镜像、虚拟机对比、安装、命令和使用方法。返回相关文档片段和来源。",
    schema: z.object({
      question: z.string().describe("需要查询知识库的用户问题。"),
    }),
  },
);
