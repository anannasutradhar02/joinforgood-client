"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import ProtectedRoute from "../components/ProtectedRoute";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

// Backend port 5000 fallback (uses NEXT_PUBLIC_API_URL when set)
const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80";

function getJoinedItemId(item) {
    return String(item?._id || item?.id || item?.eventId || "");
}

function getEventImage(event) {
    const raw =
        event?.thumbnail ||
        event?.imageUrl ||
        event?.image ||
        event?.photo ||
        event?.photoUrl ||
        event?.banner ||
        event?.event?.thumbnail ||
        event?.event?.imageUrl ||
        "";
    const cleaned = typeof raw === "string" ? raw.trim() : "";
    return cleaned || FALLBACK_IMAGE;
}

function getEventTimestamp(item) {
    const raw =
        item?.eventDate ||
        item?.date ||
        item?.event?.eventDate ||
        item?.event?.date ||
        "";
    if (!raw) return Number.MAX_SAFE_INTEGER;

    const str = String(raw).trim();
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]) - 1;
        const day = Number(dateOnlyMatch[3]);
        return new Date(year, month, day).getTime();
    }

    const parsed = new Date(str).getTime();
    return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
}

function formatEventDate(item) {
    const raw =
        item?.eventDate ||
        item?.date ||
        item?.event?.eventDate ||
        item?.event?.date ||
        "";
    if (!raw) return "Upcoming";

    const str = String(raw).trim();
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    const parsed = dateOnlyMatch
        ? new Date(
            Number(dateOnlyMatch[1]),
            Number(dateOnlyMatch[2]) - 1,
            Number(dateOnlyMatch[3])
        )
        : new Date(str);

    if (Number.isNaN(parsed.getTime())) return str;

    return parsed.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
    });
}

async function resolveAuthToken() {
    const { data: sessionData } = await authClient.getSession();
    const userEmail = sessionData?.user?.email;

    if (!userEmail) {
        return { token: "", user: null };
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

    return { token, user: sessionData.user };
}

function JoinedEventCard({ item, onLeave, leavingId }) {
    const [imgSrc, setImgSrc] = useState(() => getEventImage(item));
    const itemId = getJoinedItemId(item);
    const detailsId = item?.eventId || item?.event?._id || itemId;
    const isLeaving = String(leavingId) === itemId;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                    src={imgSrc}
                    alt={item?.title || item?.event?.title || "Joined event"}
                    onError={() => setImgSrc(FALLBACK_IMAGE)}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1 text-xs font-bold text-white">
                    {item?.eventType || item?.category || item?.event?.eventType || "Joined"}
                </span>
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-700/80 dark:text-emerald-300/90">
                        <span>{formatEventDate(item)}</span>
                        <span className="max-w-[140px] truncate text-slate-500 dark:text-slate-400">
                            {item?.location || item?.event?.location || "Local Area"}
                        </span>
                    </div>

                    <h2 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
                        {item?.title || item?.event?.title || "Community Event"}
                    </h2>

                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                        Volunteer participation confirmed
                    </p>
                </div>

                <div className="flex items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Link
                        href={`/Events/${detailsId}`}
                        className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-2 text-center text-xs font-bold text-white transition hover:from-emerald-700 hover:to-teal-700"
                    >
                        View Event
                    </Link>
                    <button
                        type="button"
                        disabled={isLeaving}
                        onClick={() => onLeave(item)}
                        className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 transition hover:bg-amber-600 hover:text-white disabled:opacity-60 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-600 dark:hover:text-white"
                    >
                        {isLeaving ? "Leaving..." : "Leave"}
                    </button>
                </div>
            </div>
        </article>
    );
}

function JoinedEventsContent() {
    const [joinedEvents, setJoinedEvents] = useState([]);
    const [userEmail, setUserEmail] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [leavingId, setLeavingId] = useState("");
    const [sortOrder, setSortOrder] = useState("asc");

    const fetchJoinedList = useCallback(async (showSpinner = false) => {
        if (showSpinner) setLoading(true);
        setError("");

        try {
            const { token, user } = await resolveAuthToken();
            if (user?.email) {
                setUserEmail(user.email);
            }

            if (!token) {
                throw new Error("Please sign in again to view your joined events.");
            }

            const res = await fetch(`${API_BASE_URL}/joined-events?t=${Date.now()}`, {
                cache: "no-store",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || "Failed to load joined events.");
            }

            const list = Array.isArray(data)
                ? data
                : Array.isArray(data?.joinedEvents)
                    ? data.joinedEvents
                    : Array.isArray(data?.events)
                        ? data.events
                        : [];

            setJoinedEvents(list);
        } catch (err) {
            setError(err?.message || "Unable to fetch joined events.");
        } finally {
            if (showSpinner) setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchJoinedList(true);
    }, [fetchJoinedList]);

    const sortedJoinedEvents = useMemo(() => {
        return [...joinedEvents].sort((a, b) => {
            const timeA = getEventTimestamp(a);
            const timeB = getEventTimestamp(b);
            return sortOrder === "asc" ? timeA - timeB : timeB - timeA;
        });
    }, [joinedEvents, sortOrder]);

    const removeItemFromList = (targetItem) => {
        const targetId = getJoinedItemId(targetItem);
        const targetEventId = String(targetItem?.eventId || targetItem?.event?._id || "");

        setJoinedEvents((prev) =>
            prev.filter((row, idx) => {
                if (row === targetItem) return false;
                const rowId = getJoinedItemId(row);
                const rowEventId = String(row?.eventId || row?.event?._id || "");
                if (targetId && rowId && rowId === targetId) return false;
                if (targetEventId && rowEventId && rowEventId === targetEventId) return false;
                return idx >= 0;
            })
        );
    };

    async function handleLeaveEvent(item) {
        const targetId = getJoinedItemId(item);
        if (!targetId) return;

        const confirmResult = await Swal.fire({
            icon: "question",
            title: "Leave this event?",
            text: "You will be removed from this event's volunteer list.",
            showCancelButton: true,
            confirmButtonText: "Yes, leave",
            confirmButtonColor: "#d97706",
        });

        if (!confirmResult.isConfirmed) return;

        setLeavingId(targetId);
        try {
            const { token } = await resolveAuthToken();
            if (!token) {
                throw new Error("Authentication token missing. Please log in again.");
            }

            const res = await fetch(`${API_BASE_URL}/joined-events/${targetId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 404) {
                removeItemFromList(item);
                await fetchJoinedList(false);
                await Swal.fire({
                    icon: "info",
                    title: "Removed",
                    text: "Removed from your joined list.",
                    timer: 1200,
                    showConfirmButton: false,
                });
                return;
            }

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || "Could not leave the event.");
            }

            removeItemFromList(item);
            await fetchJoinedList(false);

            await Swal.fire({
                icon: "success",
                title: "Left Event",
                text: "You have left this event.",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            await Swal.fire({
                icon: "error",
                title: "Action Failed",
                text: err?.message || "Unable to leave the event.",
                confirmButtonColor: "#059669",
            });
        } finally {
            setLeavingId("");
        }
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
            <section className="relative overflow-hidden rounded-3xl border border-emerald-200/40 bg-gradient-to-r from-emerald-950 via-teal-900 to-cyan-950 px-6 py-9 text-white shadow-xl sm:px-10">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div className="space-y-1.5">
                        <span className="inline-block rounded-full border border-emerald-300/30 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                            Volunteer Activity
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                            My Joined Events
                        </h1>
                        <p className="text-sm text-emerald-100/85">
                            {userEmail
                                ? `Events joined by ${userEmail} (sorted by event date)`
                                : "Events you have volunteered for, sorted by event date"}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <select
                            aria-label="Sort joined events by event date"
                            value={sortOrder}
                            onChange={(e) => setSortOrder(e.target.value)}
                            className="rounded-xl border border-emerald-300/30 bg-slate-900/80 px-3.5 py-2.5 text-xs font-bold text-emerald-100 outline-none focus:border-emerald-300"
                        >
                            <option value="asc">Date: Earliest First</option>
                            <option value="desc">Date: Latest First</option>
                        </select>

                        <Link
                            href="/Events"
                            className="inline-flex w-fit items-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105"
                        >
                            Explore More Events
                        </Link>
                    </div>
                </div>
            </section>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    Loading your joined events...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                </div>
            ) : sortedJoinedEvents.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                        You have not joined any events yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Browse upcoming community drives and click Join Event to participate.
                    </p>
                    <Link
                        href="/Events"
                        className="inline-flex rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white"
                    >
                        Browse Upcoming Events
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {sortedJoinedEvents.map((item, index) => (
                        <JoinedEventCard
                            key={getJoinedItemId(item) || `joined-${index}`}
                            item={item}
                            onLeave={() => handleLeaveEvent(item)}
                            leavingId={leavingId}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function JoinedEventsPage() {
    return (
        <ProtectedRoute>
            <JoinedEventsContent />
        </ProtectedRoute>
    );
}