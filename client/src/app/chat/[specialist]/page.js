
import { Suspense } from "react";
import SpecialistChatPage from "./SpecialistChatPage";

export default function SpecialistPage() {
    return (
        <Suspense
            fallback={
                <div className="flex h-screen items-center justify-center bg-slate-950 text-white">
                    Loading AI Chat...
                </div>
            }
        >
            <SpecialistChatPage />
        </Suspense>
    );
}
