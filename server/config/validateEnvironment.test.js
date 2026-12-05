import assert from "node:assert/strict";
import test from "node:test";
import { validateEnvironment } from "./validateEnvironment.js";

const validEnvironment = {
  CLIENT_URL: "https://app.example.com",
  MONGODB_URI: "mongodb://localhost:27017/chat",
  JWT_SECRET: "a-secure-random-secret",
  GEMINI_API_KEY: "configured",
  NODE_ENV: "production",
};

test("environment validation reports missing required variable names", () => {
  assert.throws(
    () =>
      validateEnvironment({
        ...validEnvironment,
        GEMINI_API_KEY: " ",
        MONGODB_URI: "",
      }),
    {
      message:
        "Missing required environment variables: MONGODB_URI, GEMINI_API_KEY",
    }
  );
});

test("production requires HTTPS and client configuration must be an origin", () => {
  assert.throws(
    () =>
      validateEnvironment({
        ...validEnvironment,
        CLIENT_URL: "http://app.example.com",
      }),
    { message: "CLIENT_URL must use HTTPS in production" }
  );

  assert.throws(
    () =>
      validateEnvironment({
        ...validEnvironment,
        CLIENT_URL: "https://app.example.com/path",
      }),
    { message: "CLIENT_URL must contain only the client origin" }
  );

  assert.throws(
    () =>
      validateEnvironment({
        ...validEnvironment,
        CLIENT_URL: "https://app.example.com/",
      }),
    { message: "CLIENT_URL must contain only the client origin" }
  );
});

test("valid production and development environments are accepted", () => {
  assert.doesNotThrow(() => validateEnvironment(validEnvironment));
  assert.doesNotThrow(() =>
    validateEnvironment({
      ...validEnvironment,
      NODE_ENV: "development",
      CLIENT_URL: "http://localhost:3000",
    })
  );
});
