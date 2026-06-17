import { tool } from "@langchain/core/tools";
import z from "zod";

const addTool = tool(
  async ({ a, b }) => {
    return `${a + b}`;
  },
  {
    name: "add",
    description: "计算两个数字和",
    schema: z.object({
      a: z.number().describe("第一数字"),
      b: z.number().describe("第二个数字"),
    }),
  },
);

const result = await addTool.invoke({ a: 3, b: 5 });

console.log(result);

