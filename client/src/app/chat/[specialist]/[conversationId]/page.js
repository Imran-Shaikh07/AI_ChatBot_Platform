
import { Suspense } from "react";
import ConversationPage from "./ConversationPage";

export default function Page() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
                    Loading conversation...
                </div>
            }
        >
            <ConversationPage />
        </Suspense>
    );
}
