import { afterEach, describe, expect, it, vi } from "vitest";

const socketMocks = vi.hoisted(() => {
  const listeners = {};
  const socket = {
    connected: false,
    connect: vi.fn(),
    disconnect: vi.fn(),
    on: vi.fn((event, listener) => {
      listeners[event] = listener;
      return socket;
    }),
  };

  return {
    io: vi.fn(() => socket),
    listeners,
    socket,
  };
});

vi.mock("socket.io-client", () => ({
  io: socketMocks.io,
}));

import {
  connectSocket,
  disconnectSocket,
} from "./socket";

afterEach(() => {
  disconnectSocket();
  socketMocks.io.mockClear();
  socketMocks.socket.connect.mockClear();

  for (const event of Object.keys(socketMocks.listeners)) {
    delete socketMocks.listeners[event];
  }

  vi.restoreAllMocks();
});

describe("Socket.IO client", () => {
  it("keeps reconnecting without a fixed attempt limit", () => {
    const socket = connectSocket();

    expect(socketMocks.io).toHaveBeenCalledOnce();
    expect(socketMocks.io.mock.calls[0][1]).toMatchObject({
      autoConnect: true,
      reconnection: true,
      reconnectionDelay: 1000,
      withCredentials: true,
    });
    expect(socketMocks.io.mock.calls[0][1]).not.toHaveProperty(
      "reconnectionAttempts"
    );
    expect(connectSocket()).toBe(socket);
    expect(socketMocks.socket.connect).toHaveBeenCalledOnce();
  });

  it("warns once while disconnected and resets the warning after reconnect", () => {
    const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
    connectSocket();

    socketMocks.listeners.connect_error({ message: "xhr poll error" });
    socketMocks.listeners.connect_error({ message: "xhr poll error" });
    expect(warning).toHaveBeenCalledOnce();
    expect(warning).toHaveBeenCalledWith(
      "Socket connection unavailable; retrying:",
      "xhr poll error"
    );

    socketMocks.listeners.connect();
    socketMocks.listeners.connect_error({ message: "xhr poll error" });
    expect(warning).toHaveBeenCalledTimes(2);
  });
});
