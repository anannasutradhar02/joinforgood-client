"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80";

function resolveImage(data) {
    const raw =
        data?.thumbnail ||
        data?.imageUrl ||
        data?.image ||
        data?.photo ||
        data?.photoUrl ||
        data?.banner ||
        "";
    const cleaned = typeof raw === "string" ? raw.trim() : "";
    return cleaned || FALLBACK_IMAGE;
}

function EventDetailsContent() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [imgSrc, setImgSrc] = useState(FALLBACK_IMAGE);

    const [joining, setJoining] = useState(false);
    const [hasJoined, setHasJoined] = useState(false);
    const [joinMessage, setJoinMessage] = useState("");
    const [joinError, setJoinError] = useState("");

    useEffect(() => {
        if (!id) return;
        let active = true;

        async function fetchEventDetails() {
            setLoading(true);
            setError("");

            try {
                const res = await fetch(`${API_BASE_URL}/events/${id}`);
                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(data?.message || "Could not load event details.");
                }

                const eventData = data?.event || data;
                if (active) {
                    setEvent(eventData);
                    setImgSrc(resolveImage(eventData));
                }

                try {
                    const { data: sessionData } = await authClient.getSession();
                    const userEmail = sessionData?.user?.email;
                    const token =
                        typeof window !== "undefined"
                            ? localStorage.getItem("joinforgood_token") ||
                            localStorage.getItem("token") ||
                            ""
                            : "";

                    if (active && userEmail && token) {
                        const joinedRes = await fetch(`${API_BASE_URL}/joined-events`, {
                            headers: { Authorization: `Bearer ${token}` },
                        });
                        const joinedData = await joinedRes.json().catch(() => ({}));
                        const joinedList = Array.isArray(joinedData)
                            ? joinedData
                            : Array.isArray(joinedData?.joinedEvents)
                                ? joinedData.joinedEvents
                                : Array.isArray(joinedData?.events)
                                    ? joinedData.events
                                    : [];

                        const alreadyJoined = joinedList.some(
                            (item) =>
                                String(item?.eventId || item?.event?._id || item?._id) ===
                                String(id)
                        );

                        if (active && alreadyJoined) {
                            setHasJoined(true);
                        }
                    }
                } catch { }
            } catch (err) {
                if (active) {
                    setError(err?.message || "Failed to fetch event.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        fetchEventDetails();
        return () => {
            active = false;
        };
    }, [id]);

    async function handleJoinEvent() {
        if (joining) return;

        if (hasJoined) {
            const msg = "You have already joined this event.";
            setJoinMessage(msg);
            await Swal.fire({
                icon: "info",
                title: "Already Joined",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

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

            let token =
                localStorage.getItem("joinforgood_token") ||
                localStorage.getItem("token") ||
                "";

            if (!token) {
                try {
                    const synced = await syncBackendJwt(userEmail);
                    if (typeof synced === "string") {
                        token = synced;
                    } else if (synced?.token) {
                        token = synced.token;
                    }
                    if (!token) {
                        token =
                            localStorage.getItem("joinforgood_token") ||
                            localStorage.getItem("token") ||
                            "";
                    }
                } catch { }
            }

            if (!token) {
                const jwtRes = await fetch(`${API_BASE_URL}/jwt`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email: userEmail }),
                });
                const jwtData = await jwtRes.json().catch(() => ({}));
                if (jwtRes.ok && jwtData?.token) {
                    token = jwtData.token;
                    localStorage.setItem("joinforgood_token", token);
                }
            }

            if (!token) {
                throw new Error("Please sign in again to join this event.");
            }

            const eventThumb = resolveImage(event);

            const res = await fetch(`${API_BASE_URL}/joined-events`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    eventId: id,
                    title: event?.title || "",
                    eventType: event?.eventType || event?.category || "",
                    eventDate: event?.eventDate || event?.date || "",
                    location: event?.location || "",
                    thumbnail: eventThumb,
                    imageUrl: eventThumb,
                }),
            });

            const data = await res.json().catch(() => ({}));

            if (res.status === 409 || /already joined/i.test(data?.message || "")) {
                setHasJoined(true);
                const msg = data?.message || "You have already joined this event.";
                setJoinMessage(msg);
                await Swal.fire({
                    icon: "info",
                    title: "Already Joined",
                    text: msg,
                    confirmButtonColor: "#059669",
                });
                return;
            }

            if (!res.ok) {
                throw new Error(
                    data?.message || "Unable to join this event right now."
                );
            }

            const successMsg = "You have joined this event successfully!";
            setHasJoined(true);
            setJoinMessage(successMsg);

            await Swal.fire({
                icon: "success",
                title: "Joined!",
                text: successMsg,
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (err) {
            const msg = err?.message || "Unable to join this event right now.";
            setJoinError(msg);
            await Swal.fire({
                icon: "error",
                title: "Join Failed",
                text: msg,
                confirmButtonColor: "#059669",
            });
        } finally {
            setJoining(false);
        }
    }

    if (loading) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-12">
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    Loading event details...
                </div>
            </div>
        );
    }

    if (error || !event) {
        return (
            <div className="mx-auto max-w-4xl space-y-4 px-4 py-12">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {error || "Event not found."}
                </div>
                <Link
                    href="/Events"
                    className="inline-block text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                >
                    ← Back to Upcoming Events
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl px-4 py-10">
            <div className="mb-6">
                <Link
                    href="/Events"
                    className="text-sm font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                >
                    ← Back to Upcoming Events
                </Link>
            </div>

            <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="h-64 w-full overflow-hidden bg-slate-100 dark:bg-slate-800 sm:h-80">
                    <img
                        src={imgSrc}
                        alt={event.title || "Event banner"}
                        onError={() => setImgSrc(FALLBACK_IMAGE)}
                        className="h-full w-full object-cover"
                    />
                </div>

                <div className="space-y-6 p-6 sm:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            {event.eventType || event.category || "Community Event"}
                        </span>
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            Date: {event.eventDate || event.date || "TBA"}
                        </span>
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                            {event.title}
                        </h1>
                        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                            Location: {event.location || "TBA"}
                        </p>
                    </div>

                    <div className="space-y-2 border-t border-slate-100 pt-5 dark:border-slate-800">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            About This Event
                        </h2>
                        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {event.description || "No additional details provided."}
                        </p>
                    </div>

                    {joinError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                            {joinError}
                        </div>
                    )}

                    {joinMessage && (
                        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-300">
                            {joinMessage}
                        </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6 dark:border-slate-800">
                        <Link
                            href="/Events"
                            className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        >
                            Browse more events
                        </Link>

                        <button
                            type="button"
                            onClick={handleJoinEvent}
                            disabled={joining || hasJoined}
                            className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:from-emerald-700 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-65"
                        >
                            {hasJoined
                                ? "Joined ✓"
                                : joining
                                    ? "Joining..."
                                    : "Join Event"}
                        </button>
                    </div>
                </div>
            </article>
        </div>
    );
}

export default function EventDetailsPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-4xl px-4 py-12">
                    <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                        Loading event...
                    </div>
                </div>
            }
        >
            <EventDetailsContent />
        </Suspense>
    );
}