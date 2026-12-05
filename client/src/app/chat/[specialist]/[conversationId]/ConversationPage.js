
"use client";

import { useParams } from "next/navigation";
import SpecialistChatPage from "../SpecialistChatPage";

export default function ConversationPage() {
    const params = useParams();

    return (
        <SpecialistChatPage
            initialConversationId={params.conversationId}
        />
    );
}
