export type ChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export function formatHistory(history: ChatTurn[]): string {
  if (history.length === 0) return "无";

  return history
    .map((item) => `${item.role === "user" ? "用户" : "助手"}：${item.content}`)
    .join("\n");
}


