import API from "./api";

export const sendAIMessage = async (
  conversationId,
  content,
  onChunk
) => {
  const response = await fetch(
    `${API.defaults.baseURL}/ai/chat/${conversationId}`,
    {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify({ content }),
    }
  );

  if (!response.ok) {
    let message = "Unable to send your message.";

    try {
      const body = await response.json();
      message = body.message || message;
    } catch {}

    throw new Error(message);
  }

  if (!response.body) {
    throw new Error("Streaming is not supported by this browser.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let assistantMessage = null;
  let fullText = "";

  const processEvent = (event) => {
    const lines = event.split("\n").filter(Boolean);
    let eventName = "message";
    const dataLines = [];

    for (const line of lines) {
      if (line.startsWith("event:")) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith("data:")) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;

    const parsed = JSON.parse(dataLines.join(""));

    if (eventName === "error") {
      throw new Error(parsed.message);
    }

    if (eventName === "done") {
      assistantMessage = parsed.data?.assistantMessage;
      return;
    }

    if (parsed.chunk) {
      fullText += parsed.chunk;
      onChunk?.(parsed.chunk, fullText);
    }
  };

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const event of events) {
      processEvent(event);
    }
  }

  if (buffer) processEvent(buffer);

  if (!assistantMessage) {
    throw new Error(
      "AI response ended before completion. Please try again."
    );
  }

  return {
    success: true,
    data: {
      assistantMessage,
    },
  };
};