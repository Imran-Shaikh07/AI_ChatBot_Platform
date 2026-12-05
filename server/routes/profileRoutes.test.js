import assert from "node:assert/strict";
import { createServer } from "node:http";
import test from "node:test";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import profileRoutes from "./profileRoutes.js";

test("profile routes require authentication before handling profile operations", async () => {
  const app = express();
  app.use(express.json());
  app.use("/api/profile", profileRoutes);

  const server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });

  const originalFindById = User.findById;
  const originalJwtSecret = process.env.JWT_SECRET;
  const userId = new mongoose.Types.ObjectId();
  const secret = "profile-route-test-secret";
  const user = {
    _id: userId,
    name: "Original Name",
    email: "person@example.com",
    role: "user",
    isActive: true,
    profilePictureId: null,
    profilePictureUpdatedAt: null,
    async save() {},
  };
  let userLookupCalled = false;
  User.findById = async () => {
    userLookupCalled = true;
    return user;
  };
  process.env.JWT_SECRET = secret;

  try {
    const { port } = server.address();
    const endpoint = `http://127.0.0.1:${port}/api/profile`;
    const unauthorizedResponse = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Changed Name" }),
    });

    assert.equal(unauthorizedResponse.status, 401);
    assert.equal(userLookupCalled, false);
    assert.equal((await unauthorizedResponse.json()).success, false);

    const response = await fetch(endpoint, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${jwt.sign({ id: userId }, secret)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: "  Updated Name ",
        role: "admin",
      }),
    });

    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.user.name, "Updated Name");
    assert.equal(body.user.role, "user");
    assert.equal(userLookupCalled, true);
  } finally {
    User.findById = originalFindById;
    if (originalJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalJwtSecret;
    }

    await new Promise((resolve) => server.close(resolve));
  }
});
