
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    AlertCircle,
    ArrowRight,
    Loader2,
    MessageSquareText,
    ShieldCheck,
    Sparkles,
    X,
} from "lucide-react";

import ChatSidebar from "@/components/chat/ChatSidebar";
import ChatHeader from "@/components/chat/ChatHeader";
import MessageList from "@/components/chat/MessageList";
import ChatInput from "@/components/chat/ChatInput";

import specialists from "@/config/specialists";
import {
    getConversations,
    createConversation,
    getConversation,
    deleteConversation,
} from "@/services/conversationService";
import { submitMessageFeedback } from "@/services/messageService";
import { sendAIMessage } from "@/services/aiService";
import SuggestedPrompts from "@/components/chat/SuggestedPrompts";
import { connectSocket } from "@/lib/socket";
import { getPreferences } from "@/services/preferenceService";

export default function SpecialistChatPage({ initialConversationId = null }) {
    const params = useParams();
    const router = useRouter();

    const specialistId = params.specialist;

    const specialist = specialists.find(
        (item) => item.id === specialistId
    );

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [feedbackSavingId, setFeedbackSavingId] = useState(null);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const sendingRef = useRef(false);

    const loadConversations = useCallback(async () => {
        const data = await getConversations();
        const list = Array.isArray(data) ? data : data.conversations || [];

        setConversations(
            list.filter((item) => item.specialist === specialistId)
        );
    }, [specialistId]);

    const loadActiveConversation = useCallback(async (conversationId) => {
        const data = await getConversation(conversationId);
        const conversation = data.conversation || data;

        setActiveConversation(conversation);
        setMessages(data.messages || conversation.messages || []);
    }, []);

    useEffect(() => {
        if (!specialist) {
            router.replace("/");
            return;
        }

        const initialize = async () => {
            setLoading(true);
            setError("");

            try {
                await loadConversations();

                if (initialConversationId) {
                    await loadActiveConversation(initialConversationId);
                } else {
                    setActiveConversation(null);
                    setMessages([]);
                }
            } catch (err) {
                setError(
                    err.response?.data?.message || "Unable to load conversation."
                );
            } finally {
                setLoading(false);
            }
        };

        initialize();
    }, [specialist, router, loadConversations, initialConversationId, loadActiveConversation]);

    // Socket.io: Join active conversation and receive messages
    useEffect(() => {
        const conversationId = activeConversation?._id;

        if (!conversationId) return;

        const socket = connectSocket();

        if (!socket) return;

        // Join the conversation room
        const joinConversation = () => {
            socket.emit("join-conversation", conversationId);
        };

        // Receive messages from the conversation room

        const handleNewMessage = (incomingMessage) => {
            if (!incomingMessage?._id) return;

            setMessages((previous) => {
                // Ignore messages already received
                const existingIndex = previous.findIndex(
                    (item) =>
                        String(item._id) === String(incomingMessage._id)
                );

                if (existingIndex !== -1) {
                    return previous;
                }

                // Replace the streamed placeholder with its persisted message.
                const temporaryIndex = previous.findIndex(
                    (item) =>
                        String(item._id).startsWith("temp-") &&
                        item.role === incomingMessage.role &&
                        (
                            item.content === incomingMessage.content ||
                            (
                                incomingMessage.role === "assistant" &&
                                incomingMessage.content.startsWith(item.content.trim())
                            )
                        )
                );

                if (temporaryIndex !== -1) {
                    const updatedMessages = [...previous];

                    updatedMessages[temporaryIndex] = incomingMessage;

                    return updatedMessages;
                }

                return [...previous, incomingMessage];
            });
        };
        const handleSocketError = (socketError) => {
            setError(socketError.message || "Socket connection error");
        };

        socket.on("connect", joinConversation);
        socket.on("new-message", handleNewMessage);
        socket.on("socket-error", handleSocketError);

        // Join immediately if already connected
        if (socket.connected) {
            joinConversation();
        }

        return () => {
            socket.emit("leave-conversation", conversationId);

            socket.off("connect", joinConversation);
            socket.off("new-message", handleNewMessage);
            socket.off("socket-error", handleSocketError);
        };
    }, [activeConversation?._id]);



    const handleNewChat = async () => {
        setError("");
        setSending(false);

        try {
            // Get user's saved preferences
            const preferences = await getPreferences();

            // Use preferred specialist, fallback to current specialist
            const selectedSpecialist =
                preferences?.preferredSpecialist || specialistId;

            // Create conversation using preferred specialist
            const data = await createConversation(selectedSpecialist);
            const conversation = data.conversation || data;

            setMobileSidebarOpen(false);
            setActiveConversation(conversation);
            setMessages([]);

            await loadConversations();

            // Navigate to the selected specialist's chat
            router.push(
                `/chat/${selectedSpecialist}/${conversation._id}`
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to create a conversation."
            );
        }
    };

    const handleSidebarToggle = () => {
        if (window.matchMedia("(min-width: 768px)").matches) {
            setSidebarOpen((open) => !open);
            return;
        }

        setMobileSidebarOpen(true);
    };


    const handleSendMessage = async (message) => {
        if (!activeConversation || sendingRef.current) return;

        sendingRef.current = true;
        setSending(true);
        setError("");

        const temporaryMessage = {
            _id: `temp-${Date.now()}`,
            role: "user",
            content: message,
        };

        setMessages((previous) => [...previous, temporaryMessage]);

        let temporaryAssistantId = null;

        try {
            const data = await sendAIMessage(
                activeConversation._id,
                message,
                (_chunk, fullText) => {
                    if (!temporaryAssistantId) {
                        temporaryAssistantId = `temp-assistant-${Date.now()}`;
                        setMessages((previous) => [
                            ...previous,
                            {
                                _id: temporaryAssistantId,
                                role: "assistant",
                                content: fullText,
                            },
                        ]);
                    } else {
                        setMessages((previous) =>
                            previous.map((item) =>
                                item._id === temporaryAssistantId
                                    ? { ...item, content: fullText }
                                    : item
                            )
                        );
                    }
                }
            );
            const answer = data.data?.assistantMessage;

            if (answer?.content) {
                setMessages((previous) => {
                    const answerIndex = previous.findIndex(
                        (item) => String(item._id) === String(answer._id)
                    );
                    const temporaryIndex = previous.findIndex(
                        (item) => item._id === temporaryAssistantId
                    );

                    if (answerIndex !== -1) {
                        return previous
                            .filter((_, index) => index !== temporaryIndex)
                            .map((item) =>
                                String(item._id) === String(answer._id)
                                    ? answer
                                    : item
                            );
                    }

                    if (temporaryIndex !== -1) {
                        return previous.map((item, index) =>
                            index === temporaryIndex ? answer : item
                        );
                    }

                    return [...previous, answer];
                });
            } else if (temporaryAssistantId) {
                setMessages((previous) =>
                    previous.filter(
                        (item) => item._id !== temporaryAssistantId
                    )
                );
            }

            await loadConversations();
        } catch (err) {
            setMessages((previous) =>
                previous.filter((item) =>
                    item._id !== temporaryMessage._id &&
                    item._id !== temporaryAssistantId
                )
            );

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to send your message."
            );
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };

    const handleMessageFeedback = async (messageId, rating) => {
        setFeedbackSavingId(messageId);
        setError("");

        try {
            const response = await submitMessageFeedback(messageId, rating);

            setMessages((previous) =>
                previous.map((item) =>
                    String(item._id) === String(messageId)
                        ? { ...item, feedback: response.feedback }
                        : item
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save response feedback."
            );
        } finally {
            setFeedbackSavingId(null);
        }
    };

    const handleDeleteConversation = async (conversationId) => {
        try {
            await deleteConversation(conversationId);

            setConversations((previous) =>
                previous.filter((item) => item._id !== conversationId)
            );

            if (activeConversation?._id === conversationId) {
                setActiveConversation(null);
                setMessages([]);
                router.push(`/chat/${specialistId}`);
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to delete conversation."
            );
        }
    };

    if (!specialist) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
                <Loader2 className="animate-spin" />
            </div>
        );
    }

    return (
        <main className="flex h-[calc(100dvh-65px)] min-h-0 overflow-hidden bg-slate-950 text-white">
            {sidebarOpen && (
                <div className="hidden h-full md:block">
                    <ChatSidebar
                        conversations={conversations}
                        specialistId={specialistId}
                        onNewChat={handleNewChat}
                        onDeleteConversation={handleDeleteConversation}
                    />
                </div>
            )}

            {mobileSidebarOpen && (
                <div
                    className="fixed inset-0 z-[60] md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Conversation history"
                >
                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(false)}
                        aria-label="Dismiss conversation history"
                        className="absolute inset-0 h-full w-full bg-slate-950/70 backdrop-blur-sm"
                    />
                    <div className="relative z-10 h-full w-[min(88vw,340px)] shadow-2xl">
                        <ChatSidebar
                            conversations={conversations}
                            specialistId={specialistId}
                            onNewChat={handleNewChat}
                            onDeleteConversation={handleDeleteConversation}
                            onClose={() => setMobileSidebarOpen(false)}
                        />
                    </div>
                </div>
            )}

            <section className="flex min-h-0 min-w-0 flex-1 flex-col">
                <ChatHeader
                    specialist={specialist}
                    onToggleSidebar={handleSidebarToggle}
                />

                {error && (
                    <div
                        role="alert"
                        className="mx-3 mt-3 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400 sm:mx-6"
                    >
                        <AlertCircle size={17} />
                        <p className="min-w-0 flex-1">{error}</p>
                        <button
                            type="button"
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition hover:bg-red-500/10"
                        >
                            <X size={15} />
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 text-slate-400">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400">
                            <Loader2 className="animate-spin" size={20} />
                        </div>
                        <p className="text-sm">Loading your workspace...</p>
                    </div>
                ) : !activeConversation ? (
                    <div className="flex min-h-0 flex-1 items-start justify-center overflow-y-auto bg-slate-950 px-5 py-8 sm:items-center sm:px-8">
                        <div className="my-auto w-full max-w-xl text-center">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-400 shadow-lg shadow-violet-950/10">
                                <Sparkles size={28} />
                            </div>
                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
                                {specialist.name}
                            </p>
                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                A fresh start for your next idea
                            </h2>
                            <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-400 sm:text-base">
                                Create a private conversation with your{" "}
                                {specialist.name.toLowerCase()} and get focused
                                help with what matters to you.
                            </p>
                            <button
                                type="button"
                                onClick={handleNewChat}
                                className="chat-primary-action mt-7 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-950/20 transition hover:-translate-y-0.5 hover:bg-violet-500"
                            >
                                <MessageSquareText size={17} />
                                Start a new conversation
                                <ArrowRight size={16} />
                            </button>
                            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
                                <ShieldCheck size={15} className="text-emerald-400" />
                                Your conversations are private to your account
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.length === 0 ? (
                            <SuggestedPrompts
                                specialistId={specialistId}
                                onSelect={handleSendMessage}
                            />
                        ) : (
                            <MessageList
                                messages={messages}
                                loading={sending}
                                onFeedback={handleMessageFeedback}
                                feedbackSavingId={feedbackSavingId}
                            />
                        )}
                        <ChatInput
                            onSend={handleSendMessage}
                            disabled={sending}
                        />
                    </>
                )}
            </section>
        </main>
    );
}