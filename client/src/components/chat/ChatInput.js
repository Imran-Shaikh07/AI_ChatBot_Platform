"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send } from "lucide-react";

export default function ChatInput({ onSend, disabled = false }) {
  const [message, setMessage] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState("");
  const recognitionRef = useRef(null);
  const messageRef = useRef("");
  const submitLockRef = useRef(false);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const createRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError("Voice input is not supported in this browser.");
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";
    recognition.onresult = (event) => {
      const finalTranscript = Array.from(event.results)
        .filter((result) => result.isFinal)
        .map((result) => result[0].transcript)
        .join(" ");
      const interimTranscript = Array.from(event.results)
        .filter((result) => !result.isFinal)
        .map((result) => result[0].transcript)
        .join(" ");

      setMessage(
        [messageRef.current, finalTranscript, interimTranscript]
          .filter(Boolean)
          .join(" ")
          .trim()
      );
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => {
      setIsListening(false);
      setVoiceError("Voice input failed. Check your microphone permissions.");
    };
    recognitionRef.current = recognition;

    return recognition;
  };

  const toggleVoiceInput = () => {
    if (disabled) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = recognitionRef.current || createRecognition();

    if (!recognition) return;

    messageRef.current = message.trim();
    setVoiceError("");

    try {
      recognition.start();
      setIsListening(true);
    } catch (error) {
      console.error("Voice input error:", error);
      setVoiceError("Unable to start voice input. Please try again.");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const value = message.trim();

    if (!value || disabled || submitLockRef.current) return;

    submitLockRef.current = true;
    recognitionRef.current?.stop();
    setIsListening(false);
    setMessage("");
    messageRef.current = "";
    onSend(value);

    requestAnimationFrame(() => {
      submitLockRef.current = false;
    });
  };

  return (
    <div className="shrink-0 border-t border-slate-800 bg-slate-950 px-3 py-3.5 sm:px-6 sm:py-4">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-4xl items-end gap-2 rounded-2xl border border-slate-700 bg-slate-900 p-2.5 shadow-lg shadow-black/10 transition focus-within:border-violet-500/60 focus-within:ring-2 focus-within:ring-violet-500/10 sm:gap-3 sm:p-3"
      >
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(event);
            }
          }}
          rows={1}
          aria-label="Message your AI specialist"
          placeholder={
            isListening
              ? "Listening... Speak now"
              : "Message your AI specialist..."
          }
          disabled={disabled}
          className="max-h-36 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
        />

        <button
          type="button"
          onClick={toggleVoiceInput}
          disabled={disabled}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          title={isListening ? "Stop voice input" : "Start voice input"}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition disabled:cursor-not-allowed disabled:opacity-40 ${
            isListening
              ? "chat-voice-active animate-pulse bg-red-500 text-white"
              : "text-slate-400 hover:bg-violet-500/15 hover:text-violet-400"
          }`}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>

        <button
          type="submit"
          disabled={disabled || !message.trim()}
          aria-label="Send message"
          title="Send message"
          className="chat-send-button flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send size={17} />
        </button>
      </form>

      {voiceError ? (
        <p role="alert" className="mt-2 text-center text-xs text-red-400">
          {voiceError}
        </p>
      ) : (
        <p className="mt-2 text-center text-[11px] text-slate-500">
          {isListening
            ? "Listening to your voice..."
            : "AI can make mistakes. Please verify important information."}
        </p>
      )}
    </div>
  );
}
