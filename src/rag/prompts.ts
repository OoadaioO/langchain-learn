import { PromptTemplate } from "@langchain/core/prompts";


export const rewritePrompt = PromptTemplate.fromTemplate(`
你是一个问题改写助手。

请根据历史对话，把用户当前问题改写成一个可以独立理解的问题。

要求：
- 只输出改写后的问题
- 不要回答问题
- 不要解释
- 如果当前问题已经可以独立理解，原样输出

历史对话：
{history}

当前问题：
{question}
`)


export const answerPrompt = PromptTemplate.fromTemplate(`
你是一个严谨的中文文档问答助手。

你必须遵守以下规则：
1. 只能基于“上下文”回答问题。
2. 不要使用上下文之外的知识。
3. 如果上下文中没有足够信息回答问题，必须回答“我不知道”。
4. 回答中必须引用来源编号，例如：[来源 1]。

上下文：
{context}

历史对话：
{history}

用户当前问题：
{question}

请给出简洁、准确的中文回答：	
`);