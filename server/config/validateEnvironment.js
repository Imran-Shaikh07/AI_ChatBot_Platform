const requiredVariables = [
  "CLIENT_URL",
  "MONGODB_URI",
  "JWT_SECRET",
  "GEMINI_API_KEY",
];

export const validateEnvironment = (environment = process.env) => {
  const missingVariables = requiredVariables.filter(
    (name) => !environment[name]?.trim()
  );

  if (missingVariables.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVariables.join(", ")}`
    );
  }

  let clientUrl;

  try {
    clientUrl = new URL(environment.CLIENT_URL);
  } catch {
    throw new Error("CLIENT_URL must be a valid absolute URL");
  }

  if (
    clientUrl.origin !== environment.CLIENT_URL ||
    clientUrl.search ||
    clientUrl.hash ||
    clientUrl.username ||
    clientUrl.password
  ) {
    throw new Error("CLIENT_URL must contain only the client origin");
  }

  if (
    environment.NODE_ENV === "production" &&
    clientUrl.protocol !== "https:"
  ) {
    throw new Error("CLIENT_URL must use HTTPS in production");
  }
};
