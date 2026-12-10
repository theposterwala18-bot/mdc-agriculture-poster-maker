export function messageData(sender, rawText, createdAt) {
  const text = String(rawText || "").trim();
  if (!text || text.length > 4000) throw new Error("invalid_message");
  return { sender, text, state: "sent", createdAt };
}
export const unsendData = Object.freeze({ text: "", state: "unsent" });
export function visibleMessage(message, hidden) {
  return !hidden && (message.state === "sent" || message.state === "unsent");
}
