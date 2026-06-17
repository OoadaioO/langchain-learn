# LangChain TypeScript 学习记录

## 课程 01：项目搭建与 Ollama 接入

需要掌握的知识点：

- 使用 TypeScript 搭建 LangChain 练习项目
- 安装 `langchain`、`@langchain/core`、`@langchain/ollama`、`zod`
- 理解 Ollama 在本地模型调用中的角色
- 使用 `ChatOllama` 连接本地 Ollama 模型
- 明确模型名、`baseUrl`、`temperature` 等基础配置

## 课程 02：最小模型调用

需要掌握的知识点：

- 使用 `model.invoke()` 发起一次模型调用
- 理解一次模型调用是无状态的请求响应
- 区分模型调用、模型训练、模型状态修改
- 从模型响应中读取 `response.content`

## 课程 03：聊天消息结构

需要掌握的知识点：

- 使用 `SystemMessage` 定义模型行为规则
- 使用 `HumanMessage` 表示用户输入
- 理解 `SystemMessage`、`HumanMessage`、`AIMessage` 的职责
- 明确系统消息影响回答风格和约束，用户消息表达真实问题

## 课程 04：PromptTemplate

需要掌握的知识点：

- 使用 `PromptTemplate.fromTemplate()` 创建提示词模板
- 使用 `{variable}` 定义模板变量
- 使用 `prompt.format()` 填充变量
- 理解 PromptTemplate 的价值是“模板固定，变量变化”
- 区分手写 prompt 和可复用 prompt 模板

## 课程 05：Chain 与 pipe

需要掌握的知识点：

- 使用 `prompt.pipe(model)` 组合 prompt 和 model
- 理解 `pipe()` 只是声明流程，不会立即执行
- 使用 `chain.invoke()` 真正运行流程
- 理解 chain 的基本数据流：输入变量 -> prompt -> model -> 输出
- 区分手动 `prompt.format()` + `model.invoke()` 和 chain 写法

## 课程 06：StringOutputParser

需要掌握的知识点：

- 使用 `StringOutputParser` 提取模型回复文本
- 理解模型原始返回通常是消息对象
- 理解 parser 可以把 `AIMessage` 转换成普通字符串
- 掌握基础 chain 组合：PromptTemplate -> ChatOllama -> StringOutputParser

## 课程 07：结构化输出

需要掌握的知识点：

- 让模型按 JSON 格式返回结果
- 使用 `temperature: 0` 提高输出稳定性
- 使用 `JSON.parse()` 把模型文本转换为对象
- 使用 `zod` schema 校验结构化数据
- 理解 `JSON.parse` 负责语法解析，`zod` 负责字段和类型校验
- 理解 `.strict()` 可以禁止多余字段
- 认识模型输出非纯 JSON 时的解析风险

## 课程 08：Tool 基础

需要掌握的知识点：

- 使用 `tool()` 把 TypeScript 函数包装成 LangChain 工具
- 理解工具由工具名、描述、参数 schema、执行函数组成
- 理解 `description` 主要写给模型看，帮助模型判断何时使用工具
- 理解 `schema` 用于描述和校验工具参数
- 使用 `tool.invoke()` 手动调用工具

## 课程 09：手写工具路由

需要掌握的知识点：

- 让模型输出 JSON 决策：是否调用工具、调用哪个工具、传什么参数
- 使用程序解析模型决策并调用对应工具
- 理解模型负责决策，TypeScript 程序负责执行和控制
- 掌握极简 Agent 骨架：question -> model -> tool decision -> tool execution

## 课程 10：工具结果生成最终回答

需要掌握的知识点：

- 把工具执行结果再次交给模型
- 理解 `toolResult` 是原始执行结果，`finalResponse` 是面向用户的最终回答
- 理解 Agent 循环雏形：模型 -> 工具 -> 模型
- 认识真实项目中工具结果往往需要模型整理成人类可读内容

## 课程 11：createAgent 基础

需要掌握的知识点：

- 使用 `createAgent()` 创建 LangChain Agent
- 使用 `model` 配置语言模型实例
- 使用 `tools` 注册工具列表
- 使用 `systemPrompt` 设置 Agent 行为规则
- 使用 `agent.invoke({ messages })` 发起 Agent 调用
- 理解 Agent 会自动处理：模型决策 -> 工具调用 -> 最终回答
- 认识本地 Ollama 模型是否支持 tool calling 会影响 Agent 行为

## 课程 12：Agent 消息轨迹

需要掌握的知识点：

- 查看 `result.messages` 理解 Agent 执行过程
- 识别 `human`、`ai`、`tool` 等消息类型
- 理解工具调用和工具结果都会记录在消息历史中
- 明确最后一条 `ai` 消息通常是面向用户的最终回答

## 课程 13：Agent 多轮对话

需要掌握的知识点：

- 理解模型调用本身无状态
- 使用 `BaseMessage[]` 保存完整消息历史
- 使用 `HumanMessage` 追加新的用户问题
- 把 `result.messages` 作为下一轮对话历史
- 理解多轮对话本质是：历史消息 + 新问题 -> 下一轮回答
- 区分只保存最终回答和保存完整 Agent 轨迹

## 课程 14：Agent 多工具调用

需要掌握的知识点：

- 给 Agent 注册多个工具，例如 `add`、`multiply`、`subtract`
- 理解模型根据工具 `name`、`description`、`schema` 选择工具
- 观察 Agent 自动拆解多步问题
- 理解多步工具调用流程：模型 -> 工具 -> 模型 -> 工具 -> 模型
- 理解后一次工具调用可以依赖前一次工具结果

## 课程 15：提升工具选择稳定性

需要掌握的知识点：

- 编写清晰具体的工具 `description`
- 使用 `schema.describe()` 描述参数含义
- 在 `systemPrompt` 中明确计算任务必须使用工具
- 理解工具描述越清楚，模型越容易选对工具
- 理解参数描述越清楚，模型越容易填对参数
- 理解系统提示越明确，整体行为越稳定

## 课程 16：工具参数校验与失败行为

需要掌握的知识点：

- 使用 `z.number().int()` 等 schema 限制工具参数
- 观察模型传入非法参数时的工具校验失败
- 理解 schema 能拦住错误参数，但不能完全约束模型后续行为
- 认识模型可能在工具失败后自行回答
- 理解工程原则：schema 负责硬校验，systemPrompt 负责行为约束，程序逻辑负责最终兜底

## 课程 17：Agent 工具调用次数限制

需要掌握的知识点：

- 使用 `toolCallLimitMiddleware` 限制 Agent 的工具调用次数
- 使用 `runLimit` 限制单次 `agent.invoke(...)` 中的工具调用次数
- 使用 `threadLimit` 限制整段消息历史中的工具调用总次数
- 使用 `toolName` 只限制某一个指定工具
- 理解 `runLimit` 限制的是允许执行的工具调用次数，模型仍可能尝试发起后续调用
- 理解 `exitBehavior` 的三种行为：`continue` 交回模型处理，`end` 直接结束，`error` 抛出 `ToolCallLimitExceededError`
- 官方推荐写法是直接把 `toolCallLimitMiddleware({...})` 放入 `createAgent({ middleware: [...] })`
- 当前版本与 `exactOptionalPropertyTypes: true` 存在类型兼容问题，可关闭该配置以保持官方写法

## 课程 18：Agent 错误处理

需要掌握的知识点：

- 使用 `try/catch` 包裹 `agent.invoke(...)`
- 使用 `error instanceof ToolCallLimitExceededError` 精确识别工具调用次数超限
- 理解不同错误类型需要不同处理方式
- 认识 Agent 运行可能涉及模型、工具、middleware、网络和业务逻辑，错误处理需要分层

## 课程 19：工具调用重试

需要掌握的知识点：

- 使用 `toolRetryMiddleware` 为工具调用失败添加自动重试
- 理解 `maxRetries` 表示失败后的重试次数，不是总调用次数
- 理解总尝试次数通常是 1 次原始调用加 `maxRetries` 次重试
- 使用 `onFailure: "error"` 在重试耗尽后把错误交给程序处理
- 使用 `initialDelayMs`、`backoffFactor`、`jitter` 控制重试等待策略
- 区分 `toolRetryMiddleware` 处理工具失败，`modelRetryMiddleware` 处理模型调用失败

## 课程 20：模型调用重试

需要掌握的知识点：

- 使用 `modelRetryMiddleware` 为模型调用失败添加自动重试
- 理解模型调用失败包括模型服务不可用、网络异常、超时、限流等情况
- 理解 `maxRetries` 表示失败后的重试次数，不是总调用次数
- 使用 `onFailure: "error"` 在重试耗尽后把错误交给程序处理
- 使用 `initialDelayMs`、`backoffFactor`、`jitter` 控制重试等待策略
- 区分模型重试处理模型请求失败，工具重试处理业务工具执行失败

## 课程 21：RAG 基础流程

需要掌握的知识点：

- 理解 RAG 的核心流程：文档 -> 切分 -> 向量化 -> 检索 -> 生成回答
- 使用 `RecursiveCharacterTextSplitter` 切分文档
- 使用 `OllamaEmbeddings` 和 `bge-m3` 生成文本向量
- 使用 `MemoryVectorStore` 存储和检索文档片段
- 区分 embedding 模型负责检索，聊天模型负责生成回答
- RAG 调试时先检查 `retriever` 返回的文档，再检查传入 prompt 的上下文
- 区分检索问题和生成问题：资料没找对是 retriever 问题，资料找对但回答不好是 prompt 或模型问题

## 课程 22：RAG 文档加载

需要掌握的知识点：

- 使用 `TextLoader` 从本地文本文件加载文档
- 理解 `loader.load()` 会返回 `Document[]`
- 理解 `Document` 中包含 `pageContent` 和 `metadata`
- 文件加载后仍然沿用 RAG 流程：切分 -> 向量化 -> 检索 -> 生成回答
- 通过打印检索结果的 `source` 和内容片段确认文档来源

## 课程 23：RAG 多文件加载

需要掌握的知识点：

- 使用 `DirectoryLoader` 从目录加载多个文档
- 为不同文件后缀配置对应 loader，例如 `.md` 和 `.txt` 使用 `TextLoader`
- 使用递归加载读取子目录中的文档
- 通过 `metadata.source` 确认每个文档的来源文件
- 多文件加载后仍然沿用同一套 RAG 流程

## 课程 24：RAG 文档切分参数

需要掌握的知识点：

- 使用 `chunkSize` 控制每个文档片段的最大长度
- 使用 `chunkOverlap` 控制相邻片段之间的重叠内容
- 理解 `chunkSize` 越小，切分片段通常越多，检索粒度更细
- 理解 `chunkSize` 越大，上下文更完整，但可能混入更多无关内容
- 理解切分质量会影响检索结果和最终回答稳定性

## 课程 25：Retriever k 参数

需要掌握的知识点：

- 使用 `k` 控制每次检索返回的文档片段数量
- 理解 `k` 越小，上下文越少，噪声越少，但可能漏掉关键信息
- 理解 `k` 越大，上下文越多，但后续片段可能相关性下降
- 区分 `chunkSize` 控制每片多大，`k` 控制一次拿几片
- 根据问题复杂度和文档规模调整 `k`

## 课程 26：RAG 来源引用

需要掌握的知识点：

- 使用 `metadata.source` 保留文档来源信息
- 将来源编号和文档内容一起格式化进 prompt 上下文
- 在 prompt 中要求模型回答时引用来源编号
- 通过检索日志校验回答引用是否对应真实检索结果
- 理解模型不会自动看到 metadata，必须显式放入上下文

## 课程 27：RAG 作为 Agent Tool

需要掌握的知识点：

- 将 `retriever.invoke(question)` 包装成 LangChain `tool`
- 让 Agent 根据用户问题决定是否调用知识库检索工具
- 理解 RAG Tool 提供的是知识库查询能力，不是最终回答本身
- 工具返回检索内容时建议包含来源信息，方便 Agent 生成可追溯回答
- 区分 Agent 负责决策，retriever 负责找资料，模型负责组织最终回答

## 课程 28：RAG 向量库持久化

需要掌握的知识点：

- 区分 `MemoryVectorStore` 是临时内存向量库，`HNSWLib` 可以保存本地索引
- 构建阶段流程：文档加载 -> 文档切分 -> embedding -> 构建向量索引 -> 保存索引
- 查询阶段流程：加载索引 -> 检索相关文档 -> 组织上下文 -> 模型生成回答
- 使用 `HNSWLib.fromDocuments(...)` 构建索引
- 使用 `vectorStore.save(...)` 保存索引，保存操作需要 `await`
- 使用 `HNSWLib.load(...)` 加载已有索引，避免每次启动都重新向量化全部文档

## 课程 29：RAG 索引更新策略

需要掌握的知识点：

- 理解持久化索引不会自动感知源文档变化
- 全量重建策略：删除旧索引，重新加载文档、切分、向量化并保存
- 增量追加策略：加载旧索引后追加新文档，适合新增文档场景
- 基于 hash 的更新策略：通过文件内容变化判断是否需要更新索引
- 学习阶段优先使用全量重建，简单且结果干净

## 课程 30：RAG 无答案处理

需要掌握的知识点：

- 理解 retriever 通常会返回最相近片段，但最相近不等于足够相关
- 使用 `similaritySearchWithScore` 获取文档片段和相似度分数
- 在 HNSWLib 中可将 score 理解为距离，通常越小越相关
- 通过相关问题和无关问题的分数对比，设置拒答阈值
- 当前实验中 score 小于约 `0.3` 更相关，大于约 `0.3` 可视为不相关
- 阈值依赖文档、embedding 模型和向量库，需要通过实际数据校准

## 课程 31：RAG 检索结果过滤

需要掌握的知识点：

- 使用 `similaritySearchWithScore` 获取文档和 score
- 根据 score 阈值过滤低相关文档片段
- 无相关文档时由程序直接拒答，不调用模型生成
- 有相关文档时再格式化上下文并调用模型
- 更合理的流程是检索一次，然后完成过滤、拒答判断和生成

## 课程 32：RAG Prompt 优化

需要掌握的知识点：

- 强化“只基于上下文回答”的约束
- 设计“我不知道”的回答策略
- 要求回答引用来源编号
- 减少模型使用上下文外知识补全答案
- 通过文档内问题和文档外问题验证 prompt 约束是否生效

## 课程 33：RAG 问题改写

需要掌握的知识点：

- 将用户追问改写成独立问题
- 处理“它”“这个”“那”等上下文指代
- 在多轮 RAG 中先改写问题，再检索知识库
- 区分问题改写和最终回答生成
- 检索阶段使用改写后的独立问题，最终回答阶段保留用户原始问题

## 课程 34：RAG 多轮对话

需要掌握的知识点：

- 保存历史消息以支持连续追问
- 使用历史对话帮助理解当前问题
- 区分对话记忆和知识库检索
- 避免把全部历史无限制塞进 prompt
- 程序维护 `chatHistory`，模型调用本身仍然是无状态的
- 历史主要用于问题改写和回答连贯性
- 每轮回答后追加 user 和 assistant 消息，形成下一轮上下文

## 课程 35：RAG 工程结构整理

需要掌握的知识点：

- 拆分 loader、splitter、vector store、retriever、chain
- 区分 build index 和 query index
- 统一管理模型、路径、阈值等配置
- 避免把所有逻辑堆在单个脚本中
- 入口脚本负责组织流程，`rag/` 模块负责可复用能力
- 每个模块只承担一个清晰职责，降低后续维护成本

## 课程 36：RAG 评估与测试

需要掌握的知识点：

- 准备固定问题集测试检索和回答效果
- 记录检索到的来源、score 和最终回答
- 区分检索失败、上下文不足和生成失败
- 用测试结果调整 chunk、k、score 阈值和 prompt
- 不只看最终回答，也要检查检索片段、分数和过滤结果

## 课程 37：RAG + Agent 综合实践

需要掌握的知识点：

- Agent 判断是否需要查询知识库
- Agent 调用 RAG Tool 获取上下文和来源
- Agent 基于工具结果生成最终回答
- 同时处理无答案、工具失败和来源引用
- RAG Tool 提供检索能力，Agent 负责决定是否调用和如何组织回答
- 工具触发范围要在 tool description 和 systemPrompt 中写清楚
- 不要只描述工具能做什么，也要描述什么时候必须使用工具

## 课程 38：LangSmith 调试观测

需要掌握的知识点：

- 观察 chain、agent、tool 的调用过程
- 记录输入、输出、检索片段和中间步骤
- 分析 RAG 回答错误的具体阶段
- 为后续调优提供可观测数据
- LangSmith Cloud 需要账号和 API Key，本地学习可先使用 `ConsoleCallbackHandler`
- 使用 `callbacks: [new ConsoleCallbackHandler()]` 在终端观察本地调用链
- 本地 callback 适合快速排查，LangSmith 更适合保存、搜索和对比历史 trace

## 课程 39：LangGraph 入门

需要掌握的知识点：

- 理解 LangChain Agent 和 LangGraph 的关系
- 掌握 node、edge、state 的基本概念
- 用图表达可控的 LLM 应用流程
- 理解 LangGraph 适合复杂、多步骤、可恢复的工作流
- 使用 `Annotation.Root` 定义图状态
- 使用 `StateGraph` 添加节点和边，并通过 `compile()` 编译图
- node 名不能和 state 字段名重复

## 课程 40：LangGraph 实现 RAG 流程

需要掌握的知识点：

- 设计 retrieval node、generation node、validation node
- 用条件分支处理“有答案”和“无答案”
- 使用 state 在节点之间传递 question、context、answer
- 将 RAG 流程从线性 chain 升级为可控图流程
- 使用 `addConditionalEdges` 根据 state 决定下一步节点
- 普通覆盖字段可直接使用 `Annotation<T>()`

## 课程 41：综合项目

需要掌握的知识点：

- 构建一个本地文档问答助手
- 支持索引构建和索引加载
- 支持来源引用和无答案拒答
- 支持 Agent 工具调用和基础错误处理
- 将前面课程内容整合成可复用项目结构
- 区分 `build-index`、`ask-rag`、`ask-agent` 三条运行链路
- 将通用能力沉淀到 `rag/` 模块中复用

## 后续进阶方向

- 将命令行脚本封装成可交互 CLI
- 增加更多文档类型加载器，例如 Markdown、网页、JSON
- 引入更完整的评估集和自动化测试
- 使用 LangGraph 管理更复杂的问答流程
- 接入 LangSmith Cloud 做长期 trace 分析

## 进阶 01：交互式 CLI

需要掌握的知识点：

- 使用 `readline/promises` 构建终端交互输入
- 将 RAG 问答能力封装成普通函数供 CLI 调用
- 在 CLI 循环中持续维护 `chatHistory`
- 使用 `exit` 等指令控制会话退出
- 区分 RAG 核心逻辑和命令行输入输出层

## 进阶 02：多文档类型加载

需要掌握的知识点：

- 使用 `PDFLoader` 加载 PDF 文档
- 使用 `DirectoryLoader` 批量加载目录文档
- 使用 `TextLoader` 加载 Markdown 或纯文本文件
- 将不同 loader 的结果合并成统一的 `Document[]`
- 后续 RAG 流程只依赖 `Document[]`，不关心原始文档类型

## 进阶 03：自动化评估

需要掌握的知识点：

- 准备固定问题集评估 RAG 效果
- 区分应回答问题和应拒答问题
- 使用关键词或规则做基础结果判断
- 输出每条用例的改写问题、回答和通过状态
- 用通过率观察 prompt、检索参数和阈值调整后的回归

## 进阶 04：LangGraph 多轮 RAG

需要掌握的知识点：

- 将问题改写、检索、条件分支、回答生成组织成 LangGraph 流程
- 将多轮 `history` 作为 graph state 的一部分传递
- 使用 `updateHistory` 节点追加 user 和 assistant 消息
- 使用条件边区分有上下文回答和无上下文拒答
- 理解图负责流程编排，节点负责单步逻辑

## 进阶 05：流式输出

需要掌握的知识点：

- 使用 `chain.stream(...)` 获取模型流式输出
- 使用 `for await...of` 逐块读取响应内容
- RAG 中通常先完成检索，再对生成阶段进行流式输出
- 流式输出时需要累积完整 answer，方便写入历史
- 无相关上下文时可直接拒答，不进入流式生成

## 进阶 06：配置化 CLI

需要掌握的知识点：

- 使用 `process.argv` 解析轻量命令行参数
- 使用 `--debug` 控制是否启用本地 callback 调试
- 使用 `--no-stream` 控制是否禁用流式输出
- 使用 `--help` 输出 CLI 使用说明
- 区分 CLI 参数适合控制运行模式，环境变量适合控制模型和部署配置

## 进阶 07：配置与环境治理

需要掌握的知识点：

- 统一管理 `.env`、模型配置、索引路径和 RAG 参数
- 校验必需环境变量，避免运行时才暴露配置缺失
- 区分开发、测试、生产配置
- 避免配置散落在多个脚本中

## 进阶 08：错误处理与用户友好提示

需要掌握的知识点：

- 处理索引不存在、模型服务不可用、文档加载失败等错误
- 将底层异常转换成用户可理解的提示
- 区分可恢复错误和需要中断的系统错误
- 避免在 CLI 中直接暴露大段堆栈信息

## 进阶 09：索引构建 CLI 参数化

需要掌握的知识点：

- 支持指定输入目录和索引输出目录
- 支持选择文件类型和构建模式
- 区分全量重建和增量追加
- 构建后输出文档数、chunk 数和耗时

## 进阶 10：检索调试模式

需要掌握的知识点：

- 支持 `--show-sources` 输出检索来源
- 输出 source、score、preview 等诊断信息
- 区分最终回答和调试信息
- 用调试结果调整 `k`、chunk 参数和 score 阈值

## 进阶 11：文档元数据增强

需要掌握的知识点：

- 为 `Document` 增加 title、type、source、page 等元数据
- PDF 文档保留页码信息
- Markdown 文档保留文件路径和标题信息
- 使用更可读的来源信息提升回答可追溯性

## 进阶 12：Markdown 标题感知切分

需要掌握的知识点：

- Markdown 标题结构是重要语义信息，不应只按字符数切分
- 按标题拆分文档段落，并保留标题路径
- 将标题路径写入 `metadata.titlePath`
- 对过长段落再使用字符切分
- 在来源引用中展示文件路径和标题路径

## 进阶 13：检索策略增强

需要掌握的知识点：

- 区分相似度检索、score threshold 和 MMR 检索
- 根据问题类型选择不同检索策略
- 使用多查询改写提升复杂问题召回率
- 通过检索日志比较不同策略的命中效果
- 检索策略调整需要结合评估集验证

## 进阶 14：自动化评估增强

需要掌握的知识点：

- 使用 JSON 或 CSV 管理评估问题集
- 记录每次评估的回答、来源、score 和通过状态
- 对比不同参数组合的评估结果
- 增加来源命中率和拒答准确率统计
- 用评估结果指导 chunk、k、阈值和 prompt 调整

## 进阶 15：应用封装

需要掌握的知识点：

- 封装 npm scripts 简化 build、chat、ask、eval 命令
- 编写 README 说明安装、配置和运行方式
- 整理 src/app、src/rag、src/assets 等目录职责
- 提供清晰的本地知识库助手使用流程
- 将学习代码沉淀成可复用的小型项目

## 后续课程计划

## 阶段 1：项目产品化

## 进阶 16：项目脚本与 README 完善

核心知识点：

- 整理 `package.json` scripts
- 提供 `build:index`、`chat`、`chat:stream`、`chat:agent`、`eval` 等命令
- 编写 README 说明安装、配置、构建索引和运行问答
- 说明 Ollama、模型、文档目录和索引目录

## 进阶 17：配置校验

核心知识点：

- 使用 `zod` 校验环境变量
- 检查 `OLLAMA_HOST`、`CHAT_MODEL`、`EMBEDDING_MODEL`
- 校验索引路径、文档路径和 score 阈值
- 启动时提前暴露配置错误
- 区分默认值和必填配置

## 进阶 18：错误边界

核心知识点：

- 处理 Ollama 连接失败
- 处理索引不存在、文档加载失败和 embedding 失败
- 处理工具调用失败
- 给 CLI 或 API 返回用户友好提示

## 阶段 2：服务化

## 进阶 19：HTTP API 服务

核心知识点：

- 用 Hono、Fastify、Express 或 Next Route Handler 暴露接口
- 提供 `/health`、`/ask`、`/chat`
- 将 CLI 能力升级为服务能力
- 复用现有 `rag/` 模块

## 进阶 20：流式 HTTP 响应

核心知识点：

- 将模型 stream 输出映射为 HTTP stream
- 使用 SSE 或 chunked response
- 支持 `token`、`source`、`done`、`error` 事件
- 处理客户端断开连接

## 进阶 21：会话管理

核心知识点：

- 使用 `sessionId` 管理多轮对话
- 保存 `chatHistory` 并控制历史长度
- 区分内存会话和持久化会话

## 进阶 22：索引管理 API

核心知识点：

- 通过 API 触发索引构建
- 查看索引状态
- 防止并发构建冲突
- 支持重新构建索引

## 进阶 23：前端聊天界面

核心知识点：

- 构建简单 Web Chat UI
- 支持输入、回答、来源展示
- 支持流式渲染
- 支持加载状态和错误提示

## 阶段 3：检索增强

## 进阶 24：权限和安全

核心知识点：

- 限制可读取的文档路径
- 避免任意文件读取
- 做 API 访问控制
- 处理基础 prompt injection 风险

## 进阶 25：部署

核心知识点：

- Docker 化 Node.js 应用
- 挂载索引目录和文档目录
- 连接本地或远程 Ollama
- 增加基础日志和健康检查

## 进阶 26：Markdown 结构化索引

核心知识点：

- 按 Markdown 标题切分文档
- 保留 `titlePath` 和段落层级
- 优化来源引用的可读性
- 提升 Markdown 知识库检索质量

## 进阶 27：混合检索

核心知识点：

- 结合向量检索和关键词检索
- 融合多路检索结果
- 使用规则或 rerank 提升相关性
- 对比单一向量检索和混合检索效果

## 进阶 28：多查询检索

核心知识点：

- 将一个问题改写成多个检索问题
- 合并多个检索结果
- 对检索结果去重和排序
- 提升复杂问题召回率

## 进阶 29：Rerank 重排序

核心知识点：

- 先召回多个候选 chunk
- 使用 reranker 或 LLM 对候选结果重排序
- 降低无关上下文进入 prompt 的概率
- 对比 rerank 前后的回答效果

## 阶段 4：生产治理

## 进阶 30：评估体系升级

核心知识点：

- 使用 JSON 或 CSV 管理评估集
- 保存每次评估结果
- 统计回答准确率、拒答准确率和来源命中率
- 对比不同参数组合的效果

## 进阶 31：LangGraph 复杂流程

核心知识点：

- 设计查询分类、检索、生成和校验节点
- 增加失败重试分支
- 增加人工介入分支
- 用图表达更复杂的问答工作流

## 进阶 32：缓存

核心知识点：

- 缓存 embedding
- 缓存检索结果
- 缓存相同问题回答
- 区分构建期缓存和查询期缓存

## 进阶 33：成本与性能优化

核心知识点：

- 控制 prompt 长度和检索数量
- 减少重复 embedding
- 管理并发和队列
- 记录响应耗时和性能指标

## 进阶 34：测试与 CI

核心知识点：

- 单元测试 RAG 工具函数
- 集成测试问答流程
- 在 CI 中运行基础评估集
- 防止 prompt 和参数变更引入回归

## 进阶 35：最终项目整理

核心知识点：

- 完善 README 和示例文档
- 整合 CLI、API 和 Web UI
- 打通构建索引和问答完整流程
- 清理项目结构并准备发布

## 阶段 5：多知识库与数据管理

## 进阶 36：多知识库管理

核心知识点：

- 支持多个知识库
- 每个知识库独立索引
- 查询时选择 `knowledgeBaseId`
- 隔离不同文档集合

## 进阶 37：文档上传与解析

核心知识点：

- 支持用户上传 PDF、Markdown、txt
- 上传后异步解析
- 写入文档存储
- 触发索引构建

## 进阶 38：文档版本管理

核心知识点：

- 记录文档版本
- 支持文档更新
- 支持回滚旧版本
- 索引与文档版本关联

## 进阶 39：索引任务队列

核心知识点：

- 将索引构建变成后台任务
- 支持任务状态：pending、running、failed、completed
- 防止长任务阻塞请求
- 支持重试失败任务

## 进阶 40：知识库元数据过滤

核心知识点：

- 按文档类型、标签、时间过滤
- 按用户权限过滤
- 结合 metadata filter 和 vector search
- 提升多知识库场景下的检索精度

## 阶段 6：用户、权限与多租户

## 进阶 41：用户体系

核心知识点：

- 用户注册和登录
- 用户 ID 与会话关联
- 用户拥有自己的知识库
- 区分匿名用户和登录用户

## 进阶 42：权限模型

核心知识点：

- 知识库 owner、editor、viewer
- 文档级权限
- 查询时过滤无权限文档
- 防止越权访问

## 进阶 43：多租户隔离

核心知识点：

- 设计 `tenantId`
- 数据库层隔离
- 索引层隔离
- 日志和评估结果隔离

## 进阶 44：API Key 与调用配额

核心知识点：

- 为外部调用方生成 API Key
- 统计调用次数
- 限制 QPS、token、请求量
- 处理超限错误

## 阶段 7：高级 Agent 工作流

## 进阶 45：多工具 Agent

核心知识点：

- 接入知识库检索、Web 搜索、数据库查询、文件操作等工具
- 控制工具选择
- 控制工具权限
- 处理工具失败和冲突

## 进阶 46：多 Agent 协作

核心知识点：

- 设计 Research Agent、Retrieval Agent、Summarizer Agent、Critic Agent
- 使用 Supervisor 调度多个 Agent
- 区分不同 Agent 的职责边界
- 汇总多个 Agent 的结果

## 进阶 47：Human-in-the-loop

核心知识点：

- 高风险操作前人工确认
- Agent 暂停等待用户输入
- 用户批准、拒绝或修改
- 使用 LangGraph interrupt 管理人工介入

## 进阶 48：长任务工作流

核心知识点：

- 支持异步任务
- 保存可恢复状态
- 展示任务进度
- 处理失败重试
- 使用 checkpoint 管理长流程

## 阶段 8：运营、观测与质量

## 进阶 49：生产级观测

核心知识点：

- 记录 trace、logs、metrics
- 统计 cost、latency、error rate
- 按用户和知识库维度分析调用情况
- 支持质量和性能排查

## 进阶 50：反馈闭环

核心知识点：

- 支持用户点赞和点踩
- 标注错误答案
- 收集 bad cases
- 自动生成评估集
- 用反馈改进 prompt、检索和文档质量
