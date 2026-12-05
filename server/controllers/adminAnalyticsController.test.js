import assert from "node:assert/strict";
import test from "node:test";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { getAdminAnalytics } from "./adminAnalyticsController.js";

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
      const model = { User, Conversation, Message }[modelName];
      return [key, model[methodName]];
    })
  );

  for (const [key, implementation] of Object.entries(stubs)) {
    const [modelName, methodName] = key.split(".");
    const model = { User, Conversation, Message }[modelName];
    model[methodName] = implementation;
  }

  try {
    await callback();
  } finally {
    for (const [key, implementation] of originals) {
      const [modelName, methodName] = key.split(".");
      const model = { User, Conversation, Message }[modelName];
      model[methodName] = implementation;
    }
  }
};

test("admin analytics returns aggregate engagement and performance metrics", async () => {
  const response = createResponse();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  await withModelStubs(
    {
      "User.countDocuments": async (filter) => {
        if (filter) {
          assert.deepEqual(filter, { isActive: true });
          return 8;
        }
        return 10;
      },
      "Conversation.countDocuments": async () => 12,
      "Conversation.aggregate": async (pipeline) => {
        assert.ok(pipeline[0].$match.createdAt.$gte instanceof Date);
        return [
          {
            _id: { date: todayKey, specialist: "coding" },
            count: 8,
          },
          {
            _id: { date: yesterdayKey, specialist: "coding" },
            count: 1,
          },
          {
            _id: { date: todayKey, specialist: "finance" },
            count: 2,
          },
        ];
      },
      "Message.countDocuments": async () => 41,
      "Message.aggregate": async (pipeline) => {
        const match = pipeline[0].$match;

        if (match["feedback.rating"]) {
          return [
            { _id: "positive", count: 6 },
            { _id: "negative", count: 2 },
          ];
        }

        if (match.generationDurationMs) {
          return [
            {
              measuredResponses: 5,
              averageResponseTimeMs: 1200,
              averageFirstChunkLatencyMs: 250,
              fastestResponseTimeMs: 700,
              slowestResponseTimeMs: 2400,
            },
          ];
        }

        assert.equal(match.role, "user");
        assert.ok(match.createdAt.$gte instanceof Date);
        return [
          {
            daily: [
              { _id: todayKey, count: 7 },
              { _id: yesterdayKey, count: 2 },
            ],
            summary: [{ messages: 9, activeUsers: 4 }],
          },
        ];
      },
      "User.aggregate": async (pipeline) => {
        assert.ok(pipeline[0].$match.createdAt.$gte instanceof Date);
        return [{ _id: todayKey, count: 3 }];
      },
    },
    async () => {
      await getAdminAnalytics({}, response, (error) => {
        throw error;
      });
    }
  );

  assert.equal(response.statusCode, 200);
  const { analytics } = response.body;
  assert.equal(analytics.periodDays, 7);
  assert.equal(analytics.users.total, 10);
  assert.equal(analytics.users.enabled, 8);
  assert.equal(analytics.users.activeLast7Days, 4);
  assert.equal(analytics.users.newLast7Days, 3);
  assert.equal(analytics.conversations, 12);
  assert.equal(analytics.messages, 41);
  assert.deepEqual(analytics.feedback, { positive: 6, negative: 2 });
  assert.deepEqual(analytics.performance, {
    measuredResponses: 5,
    averageResponseTimeMs: 1200,
    averageFirstChunkLatencyMs: 250,
    fastestResponseTimeMs: 700,
    slowestResponseTimeMs: 2400,
  });
  assert.equal(analytics.engagement.userMessagesLast7Days, 9);
  assert.equal(analytics.engagement.conversationsLast7Days, 11);
  assert.deepEqual(analytics.engagement.specialistUsage, [
    { specialist: "coding", count: 9 },
    { specialist: "finance", count: 2 },
  ]);
  assert.equal(analytics.engagement.dailyActivity.length, 7);
  assert.deepEqual(
    analytics.engagement.dailyActivity.find((day) => day.date === todayKey),
    {
      date: todayKey,
      userMessages: 7,
      conversations: 10,
      newUsers: 3,
    }
  );
  assert.deepEqual(
    analytics.engagement.dailyActivity.find(
      (day) => day.date === yesterdayKey
    ),
    {
      date: yesterdayKey,
      userMessages: 2,
      conversations: 1,
      newUsers: 0,
    }
  );
  assert.ok(Number.isFinite(Date.parse(analytics.generatedAt)));
});

test("admin analytics forwards database errors to Express", async () => {
  const response = createResponse();
  const databaseError = new Error("Database unavailable");
  let forwardedError;

  await withModelStubs(
    {
      "User.countDocuments": async () => {
        throw databaseError;
      },
      "Conversation.countDocuments": async () => 0,
      "Conversation.aggregate": async () => [],
      "Message.countDocuments": async () => 0,
      "Message.aggregate": async () => [],
      "User.aggregate": async () => [],
    },
    async () => {
      await getAdminAnalytics({}, response, (error) => {
        forwardedError = error;
      });
    }
  );

  assert.equal(forwardedError, databaseError);
  assert.equal(response.statusCode, null);
});
