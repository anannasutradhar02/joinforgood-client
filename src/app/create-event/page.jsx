"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Swal from "sweetalert2";
import ProtectedRoute from "../components/ProtectedRoute";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const EVENT_TYPES = [
    "Cleanup",
    "Plantation",
    "Donation",
    "Blood Drive",
    "Awareness",
    "Education",
];

function CreateEventForm() {
    const router = useRouter();

    const [title, setTitle] = useState("");
    const [eventType, setEventType] = useState("Cleanup");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");
    const [eventDate, setEventDate] = useState("");
    const [thumbnail, setThumbnail] = useState("");
    const [previewError, setPreviewError] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const handleThumbnailChange = (e) => {
        setThumbnail(e.target.value);
        setPreviewError(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const today = new Date().toISOString().split("T")[0];
        if (!eventDate || eventDate < today) {
            const msg = "Event date must be today or a future date.";
            setError(msg);
            Swal.fire({
                icon: "error",
                title: "Invalid Date",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

        setSubmitting(true);

        try {
            const { data } = await authClient.getSession();
            const userEmail = data?.user?.email;
            const userName = data?.user?.name || "Organizer";

            if (!userEmail) {
                throw new Error("Session expired. Please log in again.");
            }

            let token =
                localStorage.getItem("joinforgood_token") ||
                localStorage.getItem("token") ||
                "";

            if (!token) {
                await syncBackendJwt(userEmail);
                token =
                    localStorage.getItem("joinforgood_token") ||
                    localStorage.getItem("token") ||
                    "";
            }

            if (!token) {
                throw new Error("Could not get backend JWT token. Please log in again.");
            }

            const payload = {
                title: title.trim(),
                eventType,
                description: description.trim(),
                location: location.trim(),
                eventDate,
                thumbnail: thumbnail.trim(),
                creatorEmail: userEmail,
                organizerEmail: userEmail,
                organizerName: userName,
            };

            const res = await fetch(`${API_BASE_URL}/events`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(result.message || "Failed to create event.");
            }

            await Swal.fire({
                icon: "success",
                title: "Event Created",
                text: "Your community event has been created successfully!",
                timer: 1400,
                showConfirmButton: false,
            });

            router.push("/Events");
            router.refresh();
        } catch (err) {
            const message = err.message || "Something went wrong while creating event.";
            setError(message);
            Swal.fire({
                icon: "error",
                title: "Creation Failed",
                text: message,
                confirmButtonColor: "#059669",
            });
        } finally {
            setSubmitting(false);
        }
    };

    const trimmedThumb = thumbnail.trim();

    return (
        <div className="mx-auto max-w-3xl px-4 py-10">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-slate-900">Create Event</h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Organize a social service event and invite volunteers to join.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-slate-800">
                            Event Title *
                        </label>
                        <input
                            type="text"
                            required
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="e.g., Neighborhood Park Cleanup Drive"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-semibold text-slate-800">
                                Event Type *
                            </label>
                            <select
                                value={eventType}
                                onChange={(e) => setEventType(e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                            >
                                {EVENT_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-800">
                                Event Date *
                            </label>
                            <input
                                type="date"
                                required
                                value={eventDate}
                                onChange={(e) => setEventDate(e.target.value)}
                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                            />
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-semibold text-slate-800">
                                Location *
                            </label>
                            <input
                                type="text"
                                required
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                placeholder="e.g., Uttara Sector 7, Dhaka"
                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-800">
                                Thumbnail Image URL *
                            </label>
                            <input
                                type="url"
                                required
                                value={thumbnail}
                                onChange={handleThumbnailChange}
                                placeholder="https://example.com/event-image.jpg"
                                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                            />
                        </div>
                    </div>

                    {trimmedThumb && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <p className="mb-2 text-xs font-semibold text-slate-600">
                                Thumbnail Preview
                            </p>
                            {!previewError ? (
                                <img
                                    src={trimmedThumb}
                                    alt="Event thumbnail preview"
                                    onError={() => setPreviewError(true)}
                                    className="h-44 w-full rounded-lg object-cover"
                                />
                            ) : (
                                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                    Could not load image preview. Please check if the URL is direct and public.
                                </p>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-semibold text-slate-800">
                            Description *
                        </label>
                        <textarea
                            rows={4}
                            required
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Write details about goals, schedule, and what volunteers should bring..."
                            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-emerald-600"
                        />
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="flex items-center justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                            {submitting ? "Creating..." : "Create Event"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function CreateEventPage() {
    return (
        <ProtectedRoute>
            <CreateEventForm />
        </ProtectedRoute>
    );
}