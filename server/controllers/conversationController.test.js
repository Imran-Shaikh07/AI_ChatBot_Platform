import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import {
  createConversation,
  deleteConversation,
  getConversationById,
} from "./conversationController.js";

const createResponse = () => ({
  statusCode: null,
  body: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
});

const withModelStubs = async (stubs, callback) => {
  const originals = new Map(
    Object.keys(stubs).map((key) => {
      const [modelName, methodName] = key.split(".");
      const model = modelName === "Conversation" ? Conversation : Message;
      return [key, model[methodName]];
    })
  );

  for (const [key, implementation] of Object.entries(stubs)) {
    const [modelName, methodName] = key.split(".");
    const model = modelName === "Conversation" ? Conversation : Message;
    model[methodName] = implementation;
  }

  try {
    await callback();
  } finally {
    for (const [key, implementation] of originals) {
      const [modelName, methodName] = key.split(".");
      const model = modelName === "Conversation" ? Conversation : Message;
      model[methodName] = implementation;
    }
  }
};

test("new conversations use the user's preferred specialist and trimmed title", async () => {
  const userId = new mongoose.Types.ObjectId();
  const conversation = { _id: new mongoose.Types.ObjectId() };
  const response = createResponse();
  let createdValues;

  await withModelStubs(
    {
      "Conversation.create": async (values) => {
        createdValues = values;
        return conversation;
      },
    },
    async () => {
      await createConversation(
        {
          body: { title: "  Study notes  " },
          user: {
            _id: userId,
            preferences: { preferredSpecialist: "study" },
          },
        },
        response
      );
    }
  );

  assert.deepEqual(createdValues, {
    user: userId,
    specialist: "study",
    title: "Study notes",
  });
  assert.equal(response.statusCode, 201);
  assert.equal(response.body.conversation, conversation);
});

test("conversation lookup is scoped to its owner", async () => {
  const conversationId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const response = createResponse();

  await withModelStubs(
    {
      "Conversation.findOne": async (filter) => {
        assert.deepEqual(filter, {
          _id: conversationId.toString(),
          user: userId,
        });
        return null;
      },
    },
    async () => {
      await getConversationById(
        {
          params: { conversationId: conversationId.toString() },
          user: { _id: userId },
        },
        response
      );
    }
  );

  assert.equal(response.statusCode, 404);
  assert.equal(response.body.message, "Conversation not found");
});

test("conversation deletion scopes both message and conversation removal to the owner", async () => {
  const conversationId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const conversation = { _id: conversationId };
  const response = createResponse();
  let deletedMessages;
  let deletedConversation;

  await withModelStubs(
    {
      "Conversation.findOne": async () => conversation,
      "Conversation.deleteOne": async (filter) => {
        deletedConversation = filter;
      },
      "Message.deleteMany": async (filter) => {
        deletedMessages = filter;
      },
    },
    async () => {
      await deleteConversation(
        {
          params: { conversationId: conversationId.toString() },
          user: { _id: userId },
        },
        response
      );
    }
  );

  assert.deepEqual(deletedMessages, {
    conversation: conversationId,
    user: userId,
  });
  assert.deepEqual(deletedConversation, {
    _id: conversationId,
    user: userId,
  });
  assert.equal(response.statusCode, 200);
});
