"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function ProtectedRoute({ children }) {
    const router = useRouter();
    const [checking, setChecking] = useState(true);
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        let active = true;

        const verifySession = async () => {
            try {
                const { data } = await authClient.getSession();
                if (!active) return;

                if (data?.user) {
                    setAuthorized(true);
                } else {
                    setAuthorized(false);
                    router.replace("/login");
                }
            } catch {
                if (!active) return;
                setAuthorized(false);
                router.replace("/login");
            } finally {
                if (active) {
                    setChecking(false);
                }
            }
        };

        verifySession();

        return () => {
            active = false;
        };
    }, [router]);

    if (checking) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-slate-600">
                Checking session...
            </div>
        );
    }

    if (!authorized) {
        return null;
    }

    return <>{children}</>;
}