import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import Message from "./Message.js";

const createAssistantMessage = (rating) =>
  new Message({
    conversation: new mongoose.Types.ObjectId(),
    user: new mongoose.Types.ObjectId(),
    role: "assistant",
    content: "A response",
    feedback: { rating },
  });

test("assistant messages accept positive and negative feedback", async () => {
  for (const rating of ["positive", "negative"]) {
    await assert.doesNotReject(createAssistantMessage(rating).validate());
  }
});

test("assistant messages reject unsupported feedback ratings", async () => {
  await assert.rejects(
    createAssistantMessage("neutral").validate(),
    (error) => error.errors["feedback.rating"]?.kind === "enum"
  );
});

test("assistant messages accept response generation timings", async () => {
  const message = createAssistantMessage();
  message.generationDurationMs = 1250;
  message.firstChunkLatencyMs = 300;

  await assert.doesNotReject(message.validate());
});

test("assistant messages reject negative response generation timings", async () => {
  const message = createAssistantMessage();
  message.generationDurationMs = -1;

  await assert.rejects(
    message.validate(),
    (error) => error.errors.generationDurationMs?.kind === "min"
  );
});
