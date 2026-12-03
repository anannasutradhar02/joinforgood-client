"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const EVENTS_BANNER_IMAGE =
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1600&q=80";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80";

const EVENT_TYPES = [
    "All",
    "Cleanup",
    "Plantation",
    "Donation",
    "Blood Drive",
    "Awareness",
    "Education",
];

function getEventImage(event) {
    const raw =
        event?.thumbnail ||
        event?.imageUrl ||
        event?.image ||
        event?.photo ||
        event?.photoUrl ||
        event?.banner ||
        "";
    const cleaned = typeof raw === "string" ? raw.trim() : "";
    return cleaned || FALLBACK_IMAGE;
}

function getEventTimestamp(event) {
    const raw = event?.eventDate || event?.date;
    if (!raw) return null;

    const str = String(raw).trim();
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (dateOnlyMatch) {
        const year = Number(dateOnlyMatch[1]);
        const month = Number(dateOnlyMatch[2]) - 1;
        const day = Number(dateOnlyMatch[3]);
        return new Date(year, month, day, 23, 59, 59, 999).getTime();
    }

    const parsed = new Date(str).getTime();
    return Number.isNaN(parsed) ? null : parsed;
}

function isUpcomingEvent(event) {
    const eventTime = getEventTimestamp(event);
    if (eventTime === null) return false;

    const nowStartOfDay = new Date();
    nowStartOfDay.setHours(0, 0, 0, 0);

    return eventTime >= nowStartOfDay.getTime();
}

function EventCard({ event }) {
    const [imgSrc, setImgSrc] = useState(() => getEventImage(event));

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1.5 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/10 dark:border-slate-800 dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <div className="relative h-48 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                    src={imgSrc}
                    alt={event?.title || "Community event"}
                    onError={() => setImgSrc(FALLBACK_IMAGE)}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/15 to-transparent" />
                <span className="absolute left-3.5 top-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                    {event?.eventType || event?.category || "Community"}
                </span>
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-700/80 dark:text-emerald-300/90">
                        <span>{event?.eventDate || event?.date || "Upcoming"}</span>
                        <span className="max-w-[140px] truncate text-slate-500 dark:text-slate-400">
                            {event?.location || "Local Area"}
                        </span>
                    </div>

                    <h2 className="line-clamp-1 text-lg font-bold text-slate-900 transition group-hover:text-emerald-700 dark:text-white dark:group-hover:text-emerald-300">
                        {event?.title}
                    </h2>

                    <p className="line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {event?.description ||
                            "Join this community initiative and make an impact."}
                    </p>
                </div>

                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Link
                        href={`/Events/${event?._id}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-cyan-700"
                    >
                        View Details &amp; Join →
                    </Link>
                </div>
            </div>
        </article>
    );
}

function EventsListContent() {
    const searchParams = useSearchParams();
    const initialType = searchParams.get("type") || "All";

    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState(
        EVENT_TYPES.includes(initialType) ? initialType : "All"
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const paramType = searchParams.get("type");
        if (paramType && EVENT_TYPES.includes(paramType)) {
            setSelectedType(paramType);
        }
    }, [searchParams]);

    useEffect(() => {
        let active = true;

        async function loadEvents() {
            setLoading(true);
            setError("");

            try {
                const params = new URLSearchParams();
                if (search.trim()) params.set("search", search.trim());
                if (selectedType && selectedType !== "All") {
                    params.set("type", selectedType);
                }

                const queryStr = params.toString();
                const url = `${API_BASE_URL}/events${queryStr ? `?${queryStr}` : ""}`;

                const res = await fetch(url);
                const data = await res.json().catch(() => ({}));

                if (!res.ok) {
                    throw new Error(data?.message || "Failed to load events.");
                }

                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.events)
                        ? data.events
                        : [];

                if (active) setEvents(list);
            } catch (err) {
                if (active) {
                    setError(err?.message || "Unable to fetch events.");
                }
            } finally {
                if (active) setLoading(false);
            }
        }

        loadEvents();
        return () => {
            active = false;
        };
    }, [search, selectedType]);

    const upcomingEvents = useMemo(() => {
        const term = search.trim().toLowerCase();

        return events
            .filter(isUpcomingEvent)
            .filter((event) => {
                const eventCategory = String(
                    event?.eventType || event?.category || ""
                ).trim();
                const matchesType =
                    selectedType === "All" ||
                    eventCategory.toLowerCase() === selectedType.toLowerCase();

                if (!matchesType) return false;
                if (!term) return true;

                const title = String(event?.title || "").toLowerCase();
                const location = String(event?.location || "").toLowerCase();
                const description = String(event?.description || "").toLowerCase();
                return (
                    title.includes(term) ||
                    location.includes(term) ||
                    description.includes(term)
                );
            })
            .sort(
                (a, b) =>
                    (getEventTimestamp(a) ?? Number.MAX_SAFE_INTEGER) -
                    (getEventTimestamp(b) ?? Number.MAX_SAFE_INTEGER)
            );
    }, [events, search, selectedType]);

    const hasActiveFilter = Boolean(search.trim()) || selectedType !== "All";

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
            <section className="relative overflow-hidden rounded-3xl border border-emerald-200/40 bg-slate-950 px-6 py-11 text-white shadow-xl sm:px-10">
                <img
                    src={EVENTS_BANNER_IMAGE}
                    alt="Group of community volunteers smiling together"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/95 via-teal-900/85 to-cyan-950/80" />

                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-xl space-y-2.5">
                        <span className="inline-block rounded-full border border-emerald-300/35 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-xs">
                            Upcoming Drives
                        </span>
                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Upcoming{" "}
                            <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                                Community Events
                            </span>
                        </h1>
                        <p className="text-sm text-emerald-100/90 sm:text-base">
                            Find local initiatives, check schedules, and join hands with
                            volunteers near you.
                        </p>
                    </div>
                    <Link
                        href="/create-event"
                        className="inline-flex w-fit items-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:brightness-105"
                    >
                        + Create Event
                    </Link>
                </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-emerald-100 bg-gradient-to-br from-white via-white to-emerald-50/40 p-4 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search events by title, location, or keyword..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                    {hasActiveFilter && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setSelectedType("All");
                            }}
                            className="shrink-0 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Reset Filter
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {EVENT_TYPES.map((type) => {
                        const active = selectedType === type;
                        return (
                            <button
                                key={type}
                                type="button"
                                onClick={() => setSelectedType(type)}
                                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${active
                                    ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                                    : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                    }`}
                            >
                                {type}
                            </button>
                        );
                    })}
                </div>
            </section>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    Loading upcoming events...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                </div>
            ) : upcomingEvents.length === 0 ? (
                <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                        No upcoming events found
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Past events are hidden automatically. Try another category or create a new event.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {upcomingEvents.map((event) => (
                        <EventCard key={event._id} event={event} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function EventsPage() {
    return (
        <Suspense
            fallback={
                <div className="mx-auto max-w-6xl px-4 py-12 text-center text-sm text-slate-600 dark:text-slate-400">
                    Loading events...
                </div>
            }
        >
            <EventsListContent />
        </Suspense>
    );
}