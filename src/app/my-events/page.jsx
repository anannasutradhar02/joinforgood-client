"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import ProtectedRoute from "../components/ProtectedRoute";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80";

const EVENT_TYPES = [
    "Cleanup",
    "Plantation",
    "Donation",
    "Blood Drive",
    "Awareness",
    "Education",
];

function getTodayDateString() {
    const now = new Date();
    const offsetMs = now.getTimezoneOffset() * 60 * 1000;
    return new Date(now.getTime() - offsetMs).toISOString().split("T")[0];
}

function getTomorrowDateString() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const offsetMs = tomorrow.getTimezoneOffset() * 60 * 1000;
    return new Date(tomorrow.getTime() - offsetMs).toISOString().split("T")[0];
}

function isFutureEventDate(dateStr) {
    if (!dateStr) return false;
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr).trim());
    const targetTime = match
        ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 0, 0, 0, 0).getTime()
        : new Date(dateStr).setHours(0, 0, 0, 0);

    if (Number.isNaN(targetTime)) return false;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return targetTime > todayStart.getTime();
}

function isValidHttpUrl(value) {
    try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        return false;
    }
}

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

function MyEventCard({ event, onEdit, onDelete, deletingId }) {
    const [imgSrc, setImgSrc] = useState(() => getEventImage(event));
    const isDeleting = deletingId === event?._id;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100/90 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <div className="relative h-44 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img
                    src={imgSrc}
                    alt={event?.title || "My event"}
                    onError={() => setImgSrc(FALLBACK_IMAGE)}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1 text-xs font-bold text-white">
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

                    <h2 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
                        {event?.title}
                    </h2>

                    <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                        {event?.description || "No description provided."}
                    </p>
                </div>

                <div className="flex items-center gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Link
                        href={`/Events/${event?._id}`}
                        className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-center text-xs font-bold text-white transition hover:from-emerald-700 hover:to-teal-700"
                    >
                        Details
                    </Link>
                    <button
                        type="button"
                        onClick={() => onEdit(event)}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-600 hover:text-white dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-600 dark:hover:text-white"
                    >
                        Edit
                    </button>
                    <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => onDelete(event?._id)}
                        className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white disabled:opacity-60 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-600 dark:hover:text-white"
                    >
                        {isDeleting ? "..." : "Delete"}
                    </button>
                </div>
            </div>
        </article>
    );
}

function EditEventModal({ event, onClose, onSaved }) {
    const [title, setTitle] = useState(event?.title || "");
    const [eventType, setEventType] = useState(
        event?.eventType || event?.category || "Cleanup"
    );
    const [eventDate, setEventDate] = useState(
        event?.eventDate || event?.date || ""
    );
    const [location, setLocation] = useState(event?.location || "");
    const [thumbnail, setThumbnail] = useState(
        event?.thumbnail || event?.imageUrl || event?.image || ""
    );
    const [description, setDescription] = useState(event?.description || "");
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    if (!event) return null;

    async function showValidationAlert(titleText, msg) {
        setFormError(msg);
        await Swal.fire({
            icon: "error",
            title: titleText,
            text: msg,
            confirmButtonColor: "#059669",
        });
    }

    async function handleUpdateSubmit(e) {
        e.preventDefault();
        setFormError("");

        const trimmedTitle = title.trim();
        const trimmedLocation = location.trim();
        const trimmedThumb = thumbnail.trim();
        const trimmedDescription = description.trim();

        if (!trimmedTitle || trimmedTitle.length < 3) {
            await showValidationAlert(
                "Invalid Title",
                "Please enter an event title of at least 3 characters."
            );
            return;
        }

        if (!eventType) {
            await showValidationAlert(
                "Missing Event Type",
                "Please select an event type."
            );
            return;
        }

        if (!isFutureEventDate(eventDate)) {
            await showValidationAlert(
                "Invalid Date",
                "Event date must be in the future. Past or today's dates are not allowed."
            );
            return;
        }

        if (!trimmedLocation || trimmedLocation.length < 3) {
            await showValidationAlert(
                "Missing Location",
                "Please enter a valid event location."
            );
            return;
        }

        if (!trimmedThumb || !isValidHttpUrl(trimmedThumb)) {
            await showValidationAlert(
                "Invalid Thumbnail URL",
                "Please enter a valid http:// or https:// image URL."
            );
            return;
        }

        if (!trimmedDescription || trimmedDescription.length < 10) {
            await showValidationAlert(
                "Description Too Short",
                "Please enter a description of at least 10 characters."
            );
            return;
        }

        setSaving(true);
        try {
            const { token } = await resolveAuthToken();
            if (!token) {
                throw new Error("Authentication token missing. Please log in again.");
            }

            const updatedPayload = {
                title: trimmedTitle,
                eventType,
                eventDate,
                location: trimmedLocation,
                thumbnail: trimmedThumb,
                imageUrl: trimmedThumb,
                description: trimmedDescription,
            };

            const res = await fetch(`${API_BASE_URL}/events/${event._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(updatedPayload),
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || "Failed to update event.");
            }

            onSaved({
                ...event,
                ...updatedPayload,
            });

            await Swal.fire({
                icon: "success",
                title: "Updated!",
                text: "Your event has been updated successfully.",
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (err) {
            const msg = err?.message || "Could not update the event.";
            setFormError(msg);
            await Swal.fire({
                icon: "error",
                title: "Update Failed",
                text: msg,
                confirmButtonColor: "#059669",
            });
        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-emerald-100 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-7">
                <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                            Update Event
                        </span>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                            Edit Your Event
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        ✕
                    </button>
                </div>

                <form onSubmit={handleUpdateSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            Event Title *
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                Event Type *
                            </label>
                            <select
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            >
                                {EVENT_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                Event Date (Future Only) *
                            </label>
                            <input
                                type="date"
                                required
                                min={getTomorrowDateString()}
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                Location *
                            </label>
                            <input
                                type="text"
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                                Thumbnail URL *
                            </label>
                            <input
                                type="url"
                                required
                                value={thumbnail}
                                onChange={(e) => setThumbnail(e.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            Description *
                        </label>
                        <textarea
                            rows={4}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    {formError && (
                        <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                            {formError}
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:from-emerald-700 hover:to-cyan-700 disabled:opacity-60"
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function MyEventsContent() {
    const [events, setEvents] = useState([]);
    const [userEmail, setUserEmail] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deletingId, setDeletingId] = useState("");
    const [editingEvent, setEditingEvent] = useState(null);

    useEffect(() => {
        let active = true;

        async function loadMyEvents() {
            setLoading(true);
            setError("");

            try {
                const { token, user } = await resolveAuthToken();
                if (active && user?.email) {
                    setUserEmail(user.email);
                }

                if (!token) {
                    throw new Error("Please sign in again to view your created events.");
                }

                const res = await fetch(`${API_BASE_URL}/my-events`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data?.message || "Failed to load your events.");
                }

                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.events)
                        ? data.events
                        : [];

                if (active) {
                    setEvents(list);
                }
            } catch (err) {
                if (active) {
                    setError(err?.message || "Unable to fetch your events.");
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        loadMyEvents();
        return () => {
            active = false;
        };
    }, []);

    function handleEventSaved(updatedItem) {
        setEvents((prev) =>
            prev.map((item) => (item._id === updatedItem._id ? updatedItem : item))
        );
        setEditingEvent(null);
    }

    async function handleDeleteEvent(eventId) {
        if (!eventId) return;

        const confirmResult = await Swal.fire({
            icon: "warning",
            title: "Delete this event?",
            text: "This action will permanently remove your created event.",
            showCancelButton: true,
            confirmButtonText: "Yes, delete",
            confirmButtonColor: "#dc2626",
        });

        if (!confirmResult.isConfirmed) return;

        setDeletingId(eventId);
        try {
            const { token } = await resolveAuthToken();
            if (!token) {
                throw new Error("Authentication token missing. Please log in again.");
            }

            const res = await fetch(`${API_BASE_URL}/events/${eventId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || "Failed to delete event.");
            }

            setEvents((prev) => prev.filter((item) => item._id !== eventId));

            await Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Your event has been deleted.",
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (err) {
            await Swal.fire({
                icon: "error",
                title: "Delete Failed",
                text: err?.message || "Could not delete the event.",
                confirmButtonColor: "#059669",
            });
        } finally {
            setDeletingId("");
        }
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
            <section className="relative overflow-hidden rounded-3xl border border-emerald-200/40 bg-gradient-to-r from-emerald-950 via-teal-900 to-cyan-950 px-6 py-9 text-white shadow-xl sm:px-10">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div className="space-y-1.5">
                        <span className="inline-block rounded-full border border-emerald-300/30 bg-white/10 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                            Organizer Profile
                        </span>
                        <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                            My Created Events
                        </h1>
                        <p className="text-sm text-emerald-100/85">
                            {userEmail
                                ? `Showing events created with ${userEmail}`
                                : "Events created under your account"}
                        </p>
                    </div>

                    <Link
                        href="/create-event"
                        className="inline-flex w-fit items-center rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:brightness-105"
                    >
                        + Create New Event
                    </Link>
                </div>
            </section>

            {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    Loading your events...
                </div>
            ) : error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                    {error}
                </div>
            ) : events.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
                    <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                        You have not created any events yet
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Start a community initiative and your created events will appear here.
                    </p>
                    <Link
                        href="/create-event"
                        className="inline-flex rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-xs font-bold text-white"
                    >
                        + Create Your First Event
                    </Link>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((event) => (
                        <MyEventCard
                            key={event._id}
                            event={event}
                            onEdit={(item) => setEditingEvent(item)}
                            onDelete={handleDeleteEvent}
                            deletingId={deletingId}
                        />
                    ))}
                </div>
            )}

            {editingEvent && (
                <EditEventModal
                    key={editingEvent._id}
                    event={editingEvent}
                    onClose={() => setEditingEvent(null)}
                    onSaved={handleEventSaved}
                />
            )}
        </div>
    );
}

export default function MyEventsPage() {
    return (
        <ProtectedRoute>
            <MyEventsContent />
        </ProtectedRoute>
    );
}