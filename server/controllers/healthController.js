import mongoose from "mongoose";

export const getHealth = (req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1;

  return res.status(databaseConnected ? 200 : 503).json({
    success: databaseConnected,
    message: databaseConnected
      ? "AI ChatBot Platform API is running!"
      : "Service is temporarily unavailable",
    dependencies: {
      database: databaseConnected ? "connected" : "disconnected",
    },
    timestamp: new Date().toISOString(),
  });
};
