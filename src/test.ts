import fs from "node:fs/promises";
import path from "node:path";
import { chat } from "./rag/models.js";
import { BaseMessage, createAgent, HumanMessage } from "langchain";
import { chatModel, ollamaHost } from "./base/env.js";
import axios from "axios";

async function imageToBase64(file: string) {
  const imageBuffer = await fs.readFile(file);
  return imageBuffer.toString("base64");
}

const base64 = await imageToBase64(
  path.join(process.cwd(), `src/assets/test.png`),
);

async function imageUrlToDataUrl(
  imageUrl: string,
): Promise<string | undefined> {
  const response = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 60_000,
  });
  if (response.status === 200) {
    const contentType = response.headers["content-type"] || "image/png";
    const base64 = Buffer.from(response.data).toString("base64");
    return `data:${contentType};base64,${base64}`;
  }
}

const dataUrl = await imageUrlToDataUrl("https://file.idongjia.cn/T34589a19c80242669.png")

const messages: BaseMessage[] = [
  new HumanMessage({
    content: [
      {
        type: "text",
        content: "描述图片内容",
      },
      {
        type: "image_url",
        image_url: dataUrl
      },
    ],
  }),
];

const agent = createAgent({
  model: chat,
  tools: [],
  systemPrompt: `你是一个简洁的中文助手，帮我识别图片内容。`,
});
const resp = await agent.invoke({
  messages,
});

console.log(resp);
