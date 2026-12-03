"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

function EventDetailsContent() {
    const { id } = useParams();
    const router = useRouter();
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [joining, setJoining] = useState(false);
    const [joinMessage, setJoinMessage] = useState("");
    const [joinError, setJoinError] = useState("");
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        if (!id) return;

        let active = true;

        const fetchSingleEvent = async () => {
            setLoading(true);
            setError("");
            setImgFailed(false);

            try {
                const baseUrl =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const res = await fetch(`${baseUrl}/events/${id}`);

                if (!res.ok) {
                    throw new Error("Could not load event details.");
                }

                const data = await res.json();
                if (active) {
                    setEvent(data);
                }
            } catch (err) {
                if (active) {
                    setError(err.message || "Failed to fetch event details.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        fetchSingleEvent();

        return () => {
            active = false;
        };
    }, [id]);

    const handleJoinEvent = async () => {
        setJoining(true);
        setJoinMessage("");
        setJoinError("");

        try {
            const { data: sessionData } = await authClient.getSession();
            const userEmail = sessionData?.user?.email;

            if (!userEmail) {
                router.push("/login");
                return;
            }

            const baseUrl =
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

            const res = await fetch(`${baseUrl}/events/${id}/join`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    eventId: id,
                    volunteerEmail: userEmail,
                }),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.message || "Unable to join this event right now.");
            }

            setJoinMessage(
                data.message || "You have successfully joined this event!"
            );
        } catch (err) {
            setJoinError(err.message || "Something went wrong while joining.");
        } finally {
            setJoining(false);
        }
    };

    const rawImageSrc = event?.thumbnail || event?.image || event?.imageUrl || "";
    const imageSrc = !imgFailed ? rawImageSrc : "";

    return (
        <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
            <Link
                href="/Events"
                className="inline-flex items-center text-sm font-semibold text-emerald-700 hover:underline"
            >
                ← Back to Upcoming Events
            </Link>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
                    Loading event details...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                    {error}
                </div>
            ) : !event ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
                    Event not found.
                </div>
            ) : (
                <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 space-y-6">
                    {imageSrc ? (
                        <img
                            src={imageSrc}
                            alt={event.title}
                            onError={() => setImgFailed(true)}
                            className="h-64 w-full rounded-xl object-cover"
                        />
                    ) : (
                        <div className="flex h-52 w-full items-center justify-center rounded-xl bg-emerald-50 text-sm font-semibold text-emerald-700">
                            {event.eventType || "Community Event"}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                        <span className="rounded-md bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            {event.eventType || "Community Event"}
                        </span>
                        <span className="text-sm font-medium text-slate-500">
                            Date: {event.eventDate || "TBA"}
                        </span>
                    </div>

                    <div className="space-y-3">
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                            {event.title}
                        </h1>
                        <p className="text-sm font-medium text-slate-600">
                            Location: {event.location || "Location TBA"}
                        </p>
                    </div>

                    <div className="border-t border-slate-100 pt-5">
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                            About This Event
                        </h2>
                        <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-slate-700">
                            {event.description}
                        </p>
                    </div>

                    {joinMessage && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            {joinMessage}
                        </div>
                    )}

                    {joinError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                            {joinError}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
                        <p className="text-xs text-slate-500">
                            Need to review what you signed up for?{" "}
                            <Link
                                href="/joined-events"
                                className="font-semibold text-emerald-700 hover:underline"
                            >
                                Go to Joined Events
                            </Link>
                        </p>

                        <button
                            type="button"
                            onClick={handleJoinEvent}
                            disabled={joining}
                            className="rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {joining ? "Joining..." : "Join Event"}
                        </button>
                    </div>
                </article>
            )}
        </div>
    );
}

export default function EventDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-4xl px-4 py-10 text-sm text-slate-600">
                    Loading event details...
                </div>
            }
        >
            <EventDetailsContent />
        </Suspense>
    );
}