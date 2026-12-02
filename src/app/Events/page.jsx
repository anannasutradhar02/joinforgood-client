"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const EVENT_TYPES = ["All", "Cleanup", "Plantation", "Donation", "Awareness"];

export default function UpcomingEventsPage() {
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedType, setSelectedType] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true);
            setError("");

            try {
                const baseUrl =
                    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
                const params = new URLSearchParams();

                if (search.trim()) {
                    params.set("search", search.trim());
                }
                if (selectedType && selectedType !== "All") {
                    params.set("type", selectedType);
                }

                const queryString = params.toString();
                const url = queryString
                    ? `${baseUrl}/events?${queryString}`
                    : `${baseUrl}/events`;

                const res = await fetch(url);
                if (!res.ok) {
                    throw new Error("Failed to load upcoming events from server.");
                }

                const data = await res.json();
                setEvents(Array.isArray(data) ? data : []);
            } catch (err) {
                setError(err.message || "Something went wrong while fetching events.");
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();
    }, [search, selectedType]);

    return (
        <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        Upcoming Events
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Discover upcoming community drives and filter by title or event
                        type.
                    </p>
                </div>

                <Link
                    href="/create-event"
                    className="inline-flex w-fit items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                    + Create Event
                </Link>
            </div>

            {/* Search & Filter Box */}
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
                <div className="md:col-span-2">
                    <label
                        htmlFor="search-events"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                        Search Event Title
                    </label>
                    <input
                        id="search-events"
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by title (e.g., cleanup, plantation)..."
                        className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-600"
                    />
                </div>

                <div>
                    <label
                        htmlFor="filter-type"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
                    >
                        Category
                    </label>
                    <select
                        id="filter-type"
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none transition focus:border-emerald-600"
                    >
                        {EVENT_TYPES.map((type) => (
                            <option key={type} value={type}>
                                {type}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Content States */}
            {loading ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
                    Loading upcoming events...
                </div>
            ) : error ? (
                <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                    {error} Make sure your Express server is running on{" "}
                    <span className="font-semibold">
                        {process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}
                    </span>
                    .
                </div>
            ) : events.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
                    <p className="text-base font-semibold text-slate-800">
                        No upcoming events found
                    </p>
                    <p className="text-sm text-slate-500">
                        Try another search keyword, change the category, or add a new event.
                    </p>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((event) => (
                        <article
                            key={event._id}
                            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200"
                        >
                            <div className="space-y-3">
                                <div className="flex items-center justify-between text-xs font-medium">
                                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
                                        {event.eventType || "General"}
                                    </span>
                                    <span className="text-slate-500">{event.eventDate}</span>
                                </div>

                                <h2 className="text-lg font-semibold text-slate-900">
                                    {event.title}
                                </h2>

                                <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">
                                    {event.description}
                                </p>
                            </div>

                            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                                <span className="text-slate-500">
                                    {event.location || "Location TBA"}
                                </span>
                                <Link
                                    href={`/events/${event._id}`}
                                    className="font-semibold text-emerald-700 hover:underline"
                                >
                                    View Details →
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}