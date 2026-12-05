import { afterEach, describe, expect, it, vi } from "vitest";
import { sendAIMessage } from "./aiService";

vi.mock("./api", () => ({
  default: {
    defaults: {
      baseURL: "http://localhost:5000/api",
    },
  },
}));

const createEventStream = (...chunks) =>
  new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }

      controller.close();
    },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sendAIMessage", () => {
  it("reassembles split SSE chunks and returns the persisted assistant message", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      body: createEventStream(
        'data: {"chunk":"Hel',
        'lo"}\n\nevent: done\ndata: {"data":{"assistantMessage":{"_id":"reply-1","content":"Hello"}}}\n\n'
      ),
    });
    const onChunk = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendAIMessage("conversation-1", "Hi", onChunk);

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:5000/api/ai/chat/conversation-1",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ content: "Hi" }),
      })
    );
    expect(onChunk).toHaveBeenCalledOnce();
    expect(onChunk).toHaveBeenCalledWith("Hello", "Hello");
    expect(result.data.assistantMessage).toEqual({
      _id: "reply-1",
      content: "Hello",
    });
  });

  it("surfaces SSE error events to the caller", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        body: createEventStream(
          'event: error\ndata: {"message":"Generation failed"}\n\n'
        ),
      })
    );

    await expect(
      sendAIMessage("conversation-1", "Hi")
    ).rejects.toThrow("Generation failed");
  });

  it("rejects a stream that ends without a completion event", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        body: createEventStream('data: {"chunk":"Partial response"}\n\n'),
      })
    );

    await expect(
      sendAIMessage("conversation-1", "Hi")
    ).rejects.toThrow("AI response ended before completion");
  });
});
