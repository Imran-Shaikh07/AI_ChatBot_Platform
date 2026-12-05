import { afterEach, describe, expect, it, vi } from "vitest";
import API from "./api";
import { getConversation, getConversations } from "./conversationService";

vi.mock("./api", () => ({
  default: {
    get: vi.fn(),
  },
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe("conversation history services", () => {
  it("loads the current user's conversation list", async () => {
    const data = { conversations: [{ _id: "conversation-1" }] };
    API.get.mockResolvedValue({ data });

    await expect(getConversations()).resolves.toEqual(data);
    expect(API.get).toHaveBeenCalledWith("/conversations");
  });

  it("loads a conversation with its messages", async () => {
    const data = {
      conversation: { _id: "conversation-1" },
      messages: [{ _id: "message-1", content: "Earlier message" }],
    };
    API.get.mockResolvedValue({ data });

    await expect(getConversation("conversation-1")).resolves.toEqual(data);
    expect(API.get).toHaveBeenCalledWith("/conversations/conversation-1");
  });
});
