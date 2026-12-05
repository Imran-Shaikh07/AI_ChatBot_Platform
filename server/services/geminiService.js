
import { GoogleGenAI } from "@google/genai";

const getGeminiClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Gemini API key is not configured");
  }

  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });
};

const getGeminiTimeout = () => {
  const configuredTimeout = process.env.GEMINI_TIMEOUT_MS;

  if (!configuredTimeout) return 60000;

  const timeout = Number(configuredTimeout);

  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new Error("GEMINI_TIMEOUT_MS must be a positive number");
  }

  return timeout;
};

const withTimeout = (promise, timeout = getGeminiTimeout()) => {
  let timer;

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error(
        "Gemini request timed out. Please try again."
      );
      error.code = "GEMINI_TIMEOUT";
      reject(error);
    }, timeout);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timer);
  });
};

const generateAIResponse = async (contents, systemInstruction) => {
  const startTime = Date.now();

  console.log("Gemini request started...");

  try {
    const ai = getGeminiClient();

    const response = await withTimeout(
      ai.models.generateContent({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: 384,
          thinkingConfig: {
            thinkingLevel: "LOW",
          },
        },
      })
    );

    const elapsedTime = (
      (Date.now() - startTime) / 1000
    ).toFixed(2);

    console.log(
      `Gemini response received in ${elapsedTime} seconds`
    );

    const answer = response.text;

    if (!answer) {
      throw new Error("Gemini returned an empty response");
    }

    return answer;
  } catch (error) {
    console.error(
      `Gemini failed after ${(
        (Date.now() - startTime) / 1000
      ).toFixed(2)} seconds:`,
      error.message
    );

    throw error;
  }
};

export const generateAIStream = async function* (
  contents,
  systemInstruction
) {
  const startTime = Date.now();
  let receivedFirstChunk = false;

  console.log("Gemini stream started...");

  try {
    const ai = getGeminiClient();

    const stream = await withTimeout(
      ai.models.generateContentStream({
        model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: 384,
          thinkingConfig: {
            thinkingLevel: "LOW",
          },
        },
      })
    );

    const iterator = stream[Symbol.asyncIterator]();

    while (true) {
      const { value: chunk, done } = await withTimeout(
        iterator.next()
      );

      if (done) break;

      const text = chunk.text;

      if (!text) continue;

      if (!receivedFirstChunk) {
        receivedFirstChunk = true;

        console.log(
          `Gemini first chunk received in ${(
            (Date.now() - startTime) / 1000
          ).toFixed(2)} seconds`
        );
      }

      yield text;
    }

    console.log(
      `Gemini stream completed in ${(
        (Date.now() - startTime) / 1000
      ).toFixed(2)} seconds`
    );
  } catch (error) {
    console.error(
      `Gemini stream failed after ${(
        (Date.now() - startTime) / 1000
      ).toFixed(2)} seconds:`,
      error.message
    );

    throw error;
  }
};

export default generateAIResponse;
