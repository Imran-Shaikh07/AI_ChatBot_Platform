import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { getHealth } from "./healthController.js";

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

test("health check reports ready when MongoDB is connected", () => {
  const originalReadyState = mongoose.connection.readyState;
  mongoose.connection.readyState = 1;
  const response = createResponse();

  try {
    getHealth({}, response);
  } finally {
    mongoose.connection.readyState = originalReadyState;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.message, "AI ChatBot Platform API is running!");
  assert.equal(response.body.dependencies.database, "connected");
  assert.ok(Number.isFinite(Date.parse(response.body.timestamp)));
});

test("health check returns unavailable when MongoDB is disconnected", () => {
  const originalReadyState = mongoose.connection.readyState;
  mongoose.connection.readyState = 0;
  const response = createResponse();

  try {
    getHealth({}, response);
  } finally {
    mongoose.connection.readyState = originalReadyState;
  }

  assert.equal(response.statusCode, 503);
  assert.equal(response.body.success, false);
  assert.equal(response.body.dependencies.database, "disconnected");
});
