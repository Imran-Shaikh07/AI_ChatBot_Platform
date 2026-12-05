import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import User from "../models/User.js";
import { updatePreferences } from "./preferenceController.js";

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

test("preference updates accept only supported fields for the current user", async () => {
  const userId = new mongoose.Types.ObjectId();
  const preferences = { theme: "light", responseStyle: "concise" };
  const response = createResponse();
  const originalFindByIdAndUpdate = User.findByIdAndUpdate;
  let updateArgs;

  User.findByIdAndUpdate = (...args) => {
    updateArgs = args;
    return {
      select: async (projection) => {
        assert.equal(projection, "preferences");
        return { preferences };
      },
    };
  };

  try {
    await updatePreferences(
      {
        body: {
          theme: "light",
          responseStyle: "concise",
          role: "admin",
          email: "attacker@example.com",
        },
        user: { _id: userId },
      },
      response
    );
  } finally {
    User.findByIdAndUpdate = originalFindByIdAndUpdate;
  }

  assert.deepEqual(updateArgs, [
    userId,
    {
      $set: {
        "preferences.theme": "light",
        "preferences.responseStyle": "concise",
      },
    },
    { new: true, runValidators: true },
  ]);
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.body.preferences, preferences);
});

test("preference updates reject requests without supported fields", async () => {
  const response = createResponse();
  const originalFindByIdAndUpdate = User.findByIdAndUpdate;
  let updateCalled = false;
  User.findByIdAndUpdate = () => {
    updateCalled = true;
  };

  try {
    await updatePreferences(
      {
        body: { role: "admin" },
        user: { _id: new mongoose.Types.ObjectId() },
      },
      response
    );
  } finally {
    User.findByIdAndUpdate = originalFindByIdAndUpdate;
  }

  assert.equal(response.statusCode, 400);
  assert.equal(updateCalled, false);
});
