import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Message from "../models/Message.js";
import { submitMessageFeedback } from "./messageController.js";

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

const withMessageUpdate = async (implementation, callback) => {
  const originalFindOneAndUpdate = Message.findOneAndUpdate;
  Message.findOneAndUpdate = implementation;

  try {
    await callback();
  } finally {
    Message.findOneAndUpdate = originalFindOneAndUpdate;
  }
};

test("feedback requires an allowed rating", async () => {
  let updateCalled = false;
  const response = createResponse();

  await withMessageUpdate(async () => {
    updateCalled = true;
  }, async () => {
    await submitMessageFeedback(
      {
        params: { messageId: new mongoose.Types.ObjectId().toString() },
        body: { rating: "neutral" },
        user: { _id: new mongoose.Types.ObjectId() },
      },
      response
    );
  });

  assert.equal(response.statusCode, 400);
  assert.equal(updateCalled, false);
});

test("feedback updates only the current user's assistant message", async () => {
  const messageId = new mongoose.Types.ObjectId();
  const userId = new mongoose.Types.ObjectId();
  const feedback = { rating: "positive" };
  const response = createResponse();

  await withMessageUpdate(async (filter, update, options) => {
    assert.deepEqual(filter, {
      _id: messageId.toString(),
      user: userId,
      role: "assistant",
    });
    assert.deepEqual(update, { $set: { "feedback.rating": "positive" } });
    assert.equal(options.runValidators, true);
    return { feedback };
  }, async () => {
    await submitMessageFeedback(
      {
        params: { messageId: messageId.toString() },
        body: { rating: "positive" },
        user: { _id: userId },
      },
      response
    );
  });

  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.feedback, feedback);
});

test("feedback cannot be saved for a missing assistant message", async () => {
  const response = createResponse();

  await withMessageUpdate(async () => null, async () => {
    await submitMessageFeedback(
      {
        params: { messageId: new mongoose.Types.ObjectId().toString() },
        body: { rating: "negative" },
        user: { _id: new mongoose.Types.ObjectId() },
      },
      response
    );
  });

  assert.equal(response.statusCode, 404);
});
