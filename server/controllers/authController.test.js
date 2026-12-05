import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { Readable } from "node:stream";
import test from "node:test";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/User.js";
import {
  changePassword,
  getProfilePhoto,
  register,
  updateProfile,
  uploadProfilePhoto,
} from "./authController.js";

const createResponse = () => ({
  statusCode: null,
  body: null,
  cookies: {},
  headers: {},
  sent: null,
  status(statusCode) {
    this.statusCode = statusCode;
    return this;
  },
  json(body) {
    this.body = body;
    return this;
  },
  set(headers) {
    this.headers = headers;
    return this;
  },
  send(body) {
    this.sent = body;
    return this;
  },
  cookie(name, value, options) {
    this.cookies[name] = { value, options };
    return this;
  },
});

test("registration normalizes email, hashes password, and ignores public role", async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const previousJwtSecret = process.env.JWT_SECRET;
  const userId = new mongoose.Types.ObjectId();
  const response = createResponse();
  let createdUser;

  process.env.JWT_SECRET = "test-jwt-secret";
  User.findOne = async (filter) => {
    assert.deepEqual(filter, { email: "person@example.com" });
    return null;
  };
  User.create = async (user) => {
    createdUser = user;
    return {
      _id: userId,
      name: user.name,
      email: user.email,
      role: "user",
    };
  };

  try {
    await register(
      {
        body: {
          name: "  Example User ",
          email: " PERSON@EXAMPLE.COM ",
          password: "Password123!",
          role: "admin",
        },
      },
      response
    );
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    if (previousJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousJwtSecret;
    }
  }

  assert.equal(response.statusCode, 201);
  assert.equal(createdUser.name, "Example User");
  assert.equal(createdUser.email, "person@example.com");
  assert.equal("role" in createdUser, false);
  assert.notEqual(createdUser.password, "Password123!");
  assert.equal(await bcrypt.compare("Password123!", createdUser.password), true);
  assert.equal(response.cookies.token.options.httpOnly, true);
  assert.equal(
    jwt.verify(response.cookies.token.value, "test-jwt-secret").id,
    userId.toString()
  );
  assert.equal(response.body.user.role, "user");
});

test("registration rejects short passwords before querying the database", async () => {
  const originalFindOne = User.findOne;
  const response = createResponse();
  let lookupCalled = false;
  User.findOne = async () => {
    lookupCalled = true;
    return null;
  };

  try {
    await register(
      {
        body: {
          name: "Example User",
          email: "person@example.com",
          password: "short",
        },
      },
      response
    );
  } finally {
    User.findOne = originalFindOne;
  }

  assert.equal(response.statusCode, 400);
  assert.equal(lookupCalled, false);
});

test("registration validates names, email addresses, and password complexity", async () => {
  const originalFindOne = User.findOne;
  let lookupCalled = false;
  User.findOne = async () => {
    lookupCalled = true;
    return null;
  };

  const invalidRegistrations = [
    {
      body: {
        name: "Example 7",
        email: "person@example.com",
        password: "Password123!",
      },
      message: "Name can contain letters and spaces only.",
    },
    {
      body: {
        name: "Example User",
        email: "not-an-email",
        password: "Password123!",
      },
      message: "Please enter a valid email address.",
    },
    {
      body: {
        name: "Example User",
        email: "person@example.com",
        password: "password123",
      },
      message:
        "Password must be at least 8 characters and include an uppercase letter, a lowercase letter, a number, and a special character.",
    },
  ];

  try {
    for (const { body, message } of invalidRegistrations) {
      const response = createResponse();
      await register({ body }, response);
      assert.equal(response.statusCode, 400);
      assert.equal(response.body.message, message);
    }
  } finally {
    User.findOne = originalFindOne;
  }

  assert.equal(lookupCalled, false);
});

test("profile updates trim the name and ignore protected account fields", async () => {
  const response = createResponse();
  const user = {
    _id: new mongoose.Types.ObjectId(),
    name: "Old Name",
    email: "person@example.com",
    role: "user",
    profilePictureId: null,
    async save() {},
  };
  let saveCalled = false;
  user.save = async () => {
    saveCalled = true;
  };

  await updateProfile(
    {
      body: {
        name: "  New Name ",
        email: "attacker@example.com",
        role: "admin",
      },
      user,
    },
    response
  );

  assert.equal(response.statusCode, 200);
  assert.equal(user.name, "New Name");
  assert.equal(user.email, "person@example.com");
  assert.equal(user.role, "user");
  assert.equal(saveCalled, true);
  assert.equal(response.body.user.name, "New Name");
});

test("password changes verify the current password and hash the new password", async () => {
  const response = createResponse();
  const userId = new mongoose.Types.ObjectId();
  const user = {
    _id: userId,
    password: await bcrypt.hash("current-password", 4),
    async save() {},
  };
  const originalFindById = User.findById;
  let saveCalled = false;

  user.save = async () => {
    saveCalled = true;
  };
  User.findById = (id) => {
    assert.equal(id, userId);
    return {
      select: async (projection) => {
        assert.equal(projection, "+password");
        return user;
      },
    };
  };

  try {
    await changePassword(
      {
        body: {
          currentPassword: "current-password",
          newPassword: "a-different-password",
        },
        user: { _id: userId },
      },
      response
    );
  } finally {
    User.findById = originalFindById;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(saveCalled, true);
  assert.equal(
    await bcrypt.compare("a-different-password", user.password),
    true
  );
  assert.equal(
    await bcrypt.compare("current-password", user.password),
    false
  );
});

test("password changes reject an incorrect current password", async () => {
  const response = createResponse();
  const userId = new mongoose.Types.ObjectId();
  const user = {
    password: await bcrypt.hash("correct-password", 4),
    async save() {
      assert.fail("An incorrect current password must not be saved");
    },
  };
  const originalFindById = User.findById;
  User.findById = () => ({
    select: async () => user,
  });

  try {
    await changePassword(
      {
        body: {
          currentPassword: "wrong-password",
          newPassword: "a-different-password",
        },
        user: { _id: userId },
      },
      response
    );
  } finally {
    User.findById = originalFindById;
  }

  assert.equal(response.statusCode, 400);
  assert.equal(response.body.message, "Current password is incorrect");
});

test("profile photo uploads reject image data that does not match its MIME type", async () => {
  const response = createResponse();

  await uploadProfilePhoto(
    {
      file: {
        buffer: Buffer.from("not an image"),
        mimetype: "image/png",
      },
      user: { _id: new mongoose.Types.ObjectId() },
    },
    response
  );

  assert.equal(response.statusCode, 400);
  assert.equal(
    response.body.message,
    "Upload a valid JPEG, PNG, or WebP image"
  );
});

test("profile photo uploads store the image in GridFS and replace the old reference", async () => {
  const response = createResponse();
  const userId = new mongoose.Types.ObjectId();
  const previousPictureId = new mongoose.Types.ObjectId();
  const newPictureId = new mongoose.Types.ObjectId();
  const imageBuffer = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const originalBucketDescriptor = Object.getOwnPropertyDescriptor(
    mongoose.mongo,
    "GridFSBucket"
  );
  const originalDatabase = mongoose.connection.db;
  const originalReadyState = mongoose.connection.readyState;
  const database = {};
  const deletedPictureIds = [];
  let createdBucket;

  class FakeGridFSBucket {
    constructor(db, options) {
      assert.equal(db, database);
      assert.deepEqual(options, { bucketName: "profilePictures" });
      createdBucket = this;
    }

    openUploadStream(filename, options) {
      assert.equal(filename, "profile-photo");
      assert.equal(options.metadata.userId, userId.toString());
      assert.equal(options.metadata.contentType, "image/jpeg");

      const uploadStream = new EventEmitter();
      uploadStream.id = newPictureId;
      uploadStream.end = (buffer) => {
        uploadStream.buffer = buffer;
        uploadStream.emit("finish");
      };

      return uploadStream;
    }

    async delete(pictureId) {
      deletedPictureIds.push(pictureId.toString());
    }
  }

  const user = {
    _id: userId,
    name: "Example User",
    email: "person@example.com",
    role: "user",
    profilePictureId: previousPictureId,
    async save() {},
  };
  let saveCalled = false;
  user.save = async () => {
    saveCalled = true;
  };

  Object.defineProperty(mongoose.mongo, "GridFSBucket", {
    configurable: true,
    value: FakeGridFSBucket,
  });
  mongoose.connection.db = database;
  mongoose.connection.readyState = 1;

  try {
    await uploadProfilePhoto(
      {
        file: {
          buffer: imageBuffer,
          mimetype: "image/jpeg",
        },
        user,
      },
      response
    );
  } finally {
    Object.defineProperty(
      mongoose.mongo,
      "GridFSBucket",
      originalBucketDescriptor
    );
    mongoose.connection.db = originalDatabase;
    mongoose.connection.readyState = originalReadyState;
  }

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.user.hasProfilePicture, true);
  assert.equal(user.profilePictureId, newPictureId);
  assert.equal(user.profilePictureUpdatedAt instanceof Date, true);
  assert.equal(saveCalled, true);
  assert.deepEqual(deletedPictureIds, [previousPictureId.toString()]);
  assert.equal(createdBucket instanceof FakeGridFSBucket, true);
});

test("profile photo reads detect content types on existing GridFS uploads", async () => {
  const response = createResponse();
  const photoId = new mongoose.Types.ObjectId();
  const imageBuffer = Buffer.from([0xff, 0xd8, 0xff, 0x00]);
  const originalBucketDescriptor = Object.getOwnPropertyDescriptor(
    mongoose.mongo,
    "GridFSBucket"
  );
  const originalDatabase = mongoose.connection.db;
  const originalReadyState = mongoose.connection.readyState;
  const database = {};

  class FakeGridFSBucket {
    constructor(db, options) {
      assert.equal(db, database);
      assert.deepEqual(options, { bucketName: "profilePictures" });
    }

    find(filter) {
      assert.deepEqual(filter, { _id: photoId });
      return {
        toArray: async () => [{ _id: photoId, length: imageBuffer.length }],
      };
    }

    openDownloadStream(id) {
      assert.equal(id, photoId);
      return Readable.from([imageBuffer]);
    }
  }

  Object.defineProperty(mongoose.mongo, "GridFSBucket", {
    configurable: true,
    value: FakeGridFSBucket,
  });
  mongoose.connection.db = database;
  mongoose.connection.readyState = 1;

  try {
    await getProfilePhoto(
      {
        user: { profilePictureId: photoId },
      },
      response
    );
  } finally {
    Object.defineProperty(
      mongoose.mongo,
      "GridFSBucket",
      originalBucketDescriptor
    );
    mongoose.connection.db = originalDatabase;
    mongoose.connection.readyState = originalReadyState;
  }

  assert.equal(response.headers["Content-Type"], "image/jpeg");
  assert.deepEqual(response.sent, imageBuffer);
});
