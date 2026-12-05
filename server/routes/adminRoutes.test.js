import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import adminRoutes from "./adminRoutes.js";

test("admin analytics route requires an authenticated admin", async () => {
  const app = express();
  app.use("/api/admin", adminRoutes);

  const server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const originalJwtSecret = process.env.JWT_SECRET;
  const originals = {
    findById: User.findById,
    userCount: User.countDocuments,
    userAggregate: User.aggregate,
    conversationCount: Conversation.countDocuments,
    conversationAggregate: Conversation.aggregate,
    messageCount: Message.countDocuments,
    messageAggregate: Message.aggregate,
  };
  const secret = "route-test-secret";
  const users = {
    "ordinary-user": { role: "user", isActive: true },
    "admin-user": { role: "admin", isActive: true },
  };
  let analyticsQueryCount = 0;

  process.env.JWT_SECRET = secret;
  User.findById = async (id) => ({
    _id: id,
    ...users[id],
  });
  User.countDocuments = async () => {
    analyticsQueryCount += 1;
    return 3;
  };
  User.aggregate = async () => {
    analyticsQueryCount += 1;
    return [];
  };
  Conversation.countDocuments = async () => {
    analyticsQueryCount += 1;
    return 5;
  };
  Conversation.aggregate = async () => {
    analyticsQueryCount += 1;
    return [];
  };
  Message.countDocuments = async () => {
    analyticsQueryCount += 1;
    return 20;
  };
  Message.aggregate = async (pipeline) => {
    analyticsQueryCount += 1;

    if (pipeline[0].$match["feedback.rating"]) {
      return [{ _id: "positive", count: 2 }];
    }

    if (pipeline[0].$match.generationDurationMs) {
      return [];
    }

    return [{ daily: [], summary: [] }];
  };

  const { port } = server.address();
  const endpoint = `http://127.0.0.1:${port}/api/admin/analytics`;
  const createAuthorization = (id) =>
    `Bearer ${jwt.sign({ id }, secret)}`;

  try {
    const unauthenticatedResponse = await fetch(endpoint);
    assert.equal(unauthenticatedResponse.status, 401);

    const userResponse = await fetch(endpoint, {
      headers: {
        Authorization: createAuthorization("ordinary-user"),
      },
    });
    assert.equal(userResponse.status, 403);
    assert.equal(analyticsQueryCount, 0);

    const adminResponse = await fetch(endpoint, {
      headers: {
        Authorization: createAuthorization("admin-user"),
      },
    });
    assert.equal(adminResponse.status, 200);
    const { analytics } = await adminResponse.json();
    assert.equal(analytics.periodDays, 7);
    assert.ok(Number.isFinite(Date.parse(analytics.generatedAt)));
    assert.deepEqual(analytics.users, {
      total: 3,
      enabled: 3,
      activeLast7Days: 0,
      newLast7Days: 0,
    });
    assert.equal(analytics.conversations, 5);
    assert.equal(analytics.messages, 20);
    const { dailyActivity, ...engagementSummary } = analytics.engagement;
    assert.deepEqual(engagementSummary, {
      userMessagesLast7Days: 0,
      conversationsLast7Days: 0,
      specialistUsage: [],
    });
    assert.equal(dailyActivity.length, 7);
    assert.deepEqual(analytics.performance, {
      measuredResponses: 0,
      averageResponseTimeMs: null,
      averageFirstChunkLatencyMs: null,
      fastestResponseTimeMs: null,
      slowestResponseTimeMs: null,
    });
    assert.deepEqual(analytics.feedback, { positive: 2, negative: 0 });
    assert.equal(analyticsQueryCount, 9);
  } finally {
    User.findById = originals.findById;
    User.countDocuments = originals.userCount;
    User.aggregate = originals.userAggregate;
    Conversation.countDocuments = originals.conversationCount;
    Conversation.aggregate = originals.conversationAggregate;
    Message.countDocuments = originals.messageCount;
    Message.aggregate = originals.messageAggregate;

    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }

    await new Promise((resolve) => server.close(resolve));
  }
});
