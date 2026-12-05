import { createServer } from "node:http";
import { createRequire } from "node:module";
import { afterEach, describe, expect, it } from "vitest";
import { io as createClient } from "socket.io-client";
import User from "../../../server/models/User.js";
import Conversation from "../../../server/models/Conversation.js";
import { getIO, initializeSocket } from "../../../server/config/socket.js";

const serverRequire = createRequire(
  new URL("../../../server/package.json", import.meta.url)
);
const mongoose = serverRequire("mongoose");
const jwt = serverRequire("jsonwebtoken");

const waitForEvent = (emitter, eventName, timeout = 5000) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      emitter.off(eventName, handleEvent);
      reject(new Error(`Timed out waiting for ${eventName}`));
    }, timeout);

    const handleEvent = (...args) => {
      clearTimeout(timer);
      resolve(args.length === 1 ? args[0] : args);
    };

    emitter.once(eventName, handleEvent);
  });

describe("Socket.IO chat integration", () => {
  let client;
  let socketServer;
  let originalFindUser;
  let originalFindConversation;
  let previousJwtSecret;

  afterEach(async () => {
    client?.disconnect();

    if (socketServer) {
      await new Promise((resolve) => socketServer.close(resolve));
      socketServer = null;
    }

    if (originalFindUser) {
      User.findById = originalFindUser;
      originalFindUser = null;
    }

    if (originalFindConversation) {
      Conversation.findOne = originalFindConversation;
      originalFindConversation = null;
    }

    if (previousJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousJwtSecret;
    }

    previousJwtSecret = undefined;
  });

  it(
    "authenticates, delivers room messages, and rejoins after reconnecting",
    async () => {
      const userId = new mongoose.Types.ObjectId();
      const conversationId = new mongoose.Types.ObjectId().toString();
      const httpServer = createServer();
      const user = { _id: userId, isActive: true };

      previousJwtSecret = process.env.JWT_SECRET;
      process.env.JWT_SECRET = "socket-test-secret";
      originalFindUser = User.findById;
      originalFindConversation = Conversation.findOne;
      User.findById = async () => user;
      Conversation.findOne = async (filter) => {
        expect(filter).toEqual({ _id: conversationId, user: userId.toString() });
        return { _id: conversationId };
      };

      socketServer = initializeSocket(httpServer);
      await new Promise((resolve) => {
        httpServer.listen(0, "127.0.0.1", resolve);
      });

      const address = httpServer.address();
      const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);
      client = createClient(`http://127.0.0.1:${address.port}`, {
        extraHeaders: { cookie: `token=${encodeURIComponent(token)}` },
        reconnectionAttempts: 3,
        reconnectionDelay: 50,
        timeout: 2000,
      });

      await waitForEvent(client, "connect");

      const firstJoin = waitForEvent(client, "conversation-joined");
      client.emit("join-conversation", conversationId);
      await expect(firstJoin).resolves.toEqual({ conversationId });

      const room = `conversation:${conversationId}`;
      const firstMessage = waitForEvent(client, "new-message");
      getIO().to(room).emit("new-message", { _id: "message-1" });
      await expect(firstMessage).resolves.toEqual({ _id: "message-1" });

      const reconnect = waitForEvent(client, "connect");
      client.io.engine.transport.close();
      await reconnect;

      const secondJoin = waitForEvent(client, "conversation-joined");
      client.emit("join-conversation", conversationId);
      await expect(secondJoin).resolves.toEqual({ conversationId });

      const secondMessage = waitForEvent(client, "new-message");
      getIO().to(room).emit("new-message", { _id: "message-2" });
      await expect(secondMessage).resolves.toEqual({ _id: "message-2" });
    },
    15000
  );
});
