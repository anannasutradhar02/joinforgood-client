"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const HERO_IMAGE =
    "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1600&q=80";

const SPOTLIGHT_IMAGE =
    "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1400&q=80";

const BANNER_IMAGE =
    "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1600&q=80";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=80";

const STATS = [
    { label: "Active Volunteers", value: "2.4K+" },
    { label: "Community Drives", value: "180+" },
    { label: "Trees & Cleanups", value: "15K+" },
    { label: "Local Cities", value: "24" },
];

const HIGHLIGHTS = [
    {
        step: "01",
        title: "Discover Local Drives",
        description:
            "Explore upcoming cleanup, tree plantation, blood drive, and awareness events near your area.",
        accent: "from-emerald-500 to-teal-500",
        badge: "Local First",
    },
    {
        step: "02",
        title: "Join with One Click",
        description:
            "Sign in effortlessly and reserve your volunteer spot for any drive you care about.",
        accent: "from-teal-500 to-cyan-500",
        badge: "Instant RSVP",
    },
    {
        step: "03",
        title: "Organize & Lead",
        description:
            "Launch your own community initiative and rally neighbors toward measurable impact.",
        accent: "from-cyan-500 to-emerald-600",
        badge: "Community Led",
    },
];

const CATEGORIES = [
    "Cleanup",
    "Plantation",
    "Donation",
    "Blood Drive",
    "Awareness",
    "Education",
];

const GALLERY_ITEMS = [
    {
        title: "Neighborhood Street Cleanup",
        location: "Mirpur, Dhaka",
        tag: "Cleanup",
        image:
            "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1000&q=80",
    },
    {
        title: "Urban Tree Plantation Drive",
        location: "Dhanmondi Lake, Dhaka",
        tag: "Plantation",
        image:
            "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1000&q=80",
    },
    {
        title: "Winter Blanket & Warmth Relief",
        location: "Mohammadpur, Dhaka",
        tag: "Donation",
        image:
            "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1000&q=80",
    },
    {
        title: "Community Food Pack Distribution",
        location: "Uttara, Dhaka",
        tag: "Donation",
        image:
            "https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1000&q=80",
    },
    {
        title: "Youth Volunteer Orientation",
        location: "Banani, Dhaka",
        tag: "Awareness",
        image:
            "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1000&q=80",
    },
    {
        title: "Local Learning & Book Circle",
        location: "Shyamoli, Dhaka",
        tag: "Education",
        image:
            "https://images.unsplash.com/photo-1509099836639-18ba1795216d?auto=format&fit=crop&w=1000&q=80",
    },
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

function HomeEventCard({ event }) {
    const [imgSrc, setImgSrc] = useState(() => getEventImage(event));

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm transition duration-200 hover:-translate-y-1.5 hover:border-emerald-400 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500" />

            <div className="relative h-48 w-full overflow-hidden bg-slate-200 dark:bg-slate-800">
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
                    <div className="flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <span>{event?.eventDate || event?.date || "Upcoming"}</span>
                        <span className="max-w-[140px] truncate text-slate-600 dark:text-slate-300">
                            {event?.location || "Local Area"}
                        </span>
                    </div>

                    <h3 className="line-clamp-1 text-lg font-bold !text-slate-900 transition group-hover:!text-emerald-700 dark:!text-white dark:group-hover:!text-emerald-300">
                        {event?.title}
                    </h3>

                    <p className="line-clamp-2 text-sm leading-relaxed !text-slate-600 dark:!text-slate-300">
                        {event?.description ||
                            "Join this community initiative and make an impact."}
                    </p>
                </div>

                <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Link
                        href={`/Events/${event?._id}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2.5 text-xs font-bold !text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-cyan-700"
                    >
                        View Details & Join →
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default function HomePage() {
    const [upcomingEvents, setUpcomingEvents] = useState([]);
    const [loadingEvents, setLoadingEvents] = useState(true);
    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    useEffect(() => {
        let active = true;

        async function loadUpcoming() {
            setLoadingEvents(true);
            try {
                const res = await fetch(`${API_BASE_URL}/events?limit=6`);
                const data = await res.json().catch(() => []);
                const list = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.events)
                    ? data.events
                    : [];

                if (active) {
                    setUpcomingEvents(list.slice(0, 6));
                }
            } catch {
                if (active) {
                    setUpcomingEvents([]);
                }
            } finally {
                if (active) {
                    setLoadingEvents(false);
                }
            }
        }

        loadUpcoming();
        return () => {
            active = false;
        };
    }, []);

    function handleNewsletterSubmit(e) {
        e.preventDefault();
        if (!newsletterEmail.trim()) return;
        setSubscribed(true);
        setNewsletterEmail("");
    }

    return (
        <div className="relative overflow-x-clip">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-emerald-300/20 via-teal-300/20 to-cyan-300/20 blur-3xl" />

            <div className="relative mx-auto max-w-6xl space-y-16 px-4 py-10">
                {/* Hero Section */}
                <section className="relative min-h-[430px] overflow-hidden rounded-3xl border border-emerald-200/40 bg-slate-950 text-white shadow-2xl shadow-emerald-950/15">
                    <img
                        src={HERO_IMAGE}
                        alt="Volunteers working together in the community"
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-teal-900/80 to-cyan-950/85" />
                    <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-400/25 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-12 h-72 w-72 rounded-full bg-cyan-400/25 blur-3xl" />

                    <div className="relative z-10 flex min-h-[430px] flex-col justify-between p-6 sm:p-12">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/35 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-200 backdrop-blur-md">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                Community Action Platform
                            </span>
                            <span className="rounded-full border border-white/15 bg-black/25 px-3.5 py-1 text-xs font-medium text-teal-100 backdrop-blur-xs">
                                Local Drives • Real Impact
                            </span>
                        </div>

                        <div className="my-8 max-w-2xl space-y-5">
                            <h1 className="text-3xl font-extrabold tracking-tight !text-white sm:text-5xl">
                                Turn everyday goodwill into{" "}
                                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                                    real community impact.
                                </span>
                            </h1>

                            <p className="text-base leading-relaxed !text-emerald-50/95 sm:text-lg">
                                JoinForGood connects passionate volunteers and local
                                organizers to run meaningful social drives—from neighborhood
                                cleanups to tree plantations and community support.
                            </p>

                            <div className="flex flex-wrap items-center gap-3.5 pt-2">
                                <Link
                                    href="/Events"
                                    className="rounded-xl bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 px-6 py-3 text-sm font-bold !text-slate-950 shadow-lg shadow-emerald-950/40 transition hover:scale-[1.02]"
                                >
                                    Explore Upcoming Events
                                </Link>
                                <Link
                                    href="/create-event"
                                    className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold !text-white backdrop-blur-md transition hover:bg-white/20"
                                >
                                    Create an Event
                                </Link>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
                            {STATS.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 backdrop-blur-xs"
                                >
                                    <p className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-lg font-extrabold text-transparent sm:text-xl">
                                        {stat.value}
                                    </p>
                                    <p className="text-xs font-medium !text-emerald-100/85">
                                        {stat.label}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Social Work Split Card: Text on Left, Image on Right */}
                <section className="overflow-hidden rounded-3xl border border-emerald-200/80 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    <div className="grid items-stretch md:grid-cols-2">
                        <div className="flex flex-col justify-center space-y-5 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-6 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:p-10">
                            <span className="inline-flex w-fit items-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 px-3.5 py-1 text-xs font-bold !text-white shadow-xs">
                                Grassroots Social Work
                            </span>

                            <h2 className="text-2xl font-extrabold tracking-tight !text-slate-900 dark:!text-white sm:text-3xl">
                                Standing beside neighbors when{" "}
                                <span className="bg-gradient-to-r from-emerald-700 to-teal-600 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
                                    support matters most.
                                </span>
                            </h2>

                            <p className="text-sm leading-relaxed !text-slate-700 dark:!text-slate-300 sm:text-base">
                                From winter clothing distribution and clean water drives to
                                youth learning circles and street cleanups, small coordinated
                                efforts bring dignity and hope to local families.
                            </p>

                            <ul className="space-y-2.5 text-sm font-medium !text-slate-800 dark:!text-slate-200">
                                <li className="flex items-center gap-2.5 !text-slate-800 dark:!text-slate-200">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
                                    Direct neighborhood relief & food/warmth drives
                                </li>
                                <li className="flex items-center gap-2.5 !text-slate-800 dark:!text-slate-200">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-teal-500 to-cyan-500" />
                                    Eco-friendly tree planting & public space care
                                </li>
                                <li className="flex items-center gap-2.5 !text-slate-800 dark:!text-slate-200">
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-600" />
                                    Transparent community schedules & volunteer signups
                                </li>
                            </ul>

                            <div className="pt-2">
                                <Link
                                    href="/Events"
                                    className="inline-flex items-center rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-5 py-2.5 text-sm font-bold !text-white shadow-sm transition hover:from-emerald-700 hover:to-cyan-700"
                                >
                                    Join a Local Drive →
                                </Link>
                            </div>
                        </div>

                        <div className="relative min-h-[280px] overflow-hidden bg-slate-900 md:min-h-[380px]">
                            <img
                                src={SPOTLIGHT_IMAGE}
                                alt="Social work volunteers supporting community members"
                                className="h-full w-full object-cover object-center transition duration-500 hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-transparent to-emerald-950/15" />
                            <div className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/20 bg-slate-950/75 px-4 py-3 text-white backdrop-blur-md">
                                <p className="text-xs font-bold uppercase tracking-wider !text-emerald-300">
                                    Community Spirit
                                </p>
                                <p className="mt-0.5 text-sm font-semibold !text-white">
                                    Shared hands, cleaner streets, stronger neighborhoods.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 6 Upcoming Events Section */}
                <section className="space-y-6">
                    <div className="flex flex-col justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-cyan-50 px-5 py-4 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:flex-row sm:items-end">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                Featured Drives
                            </span>
                            <h2 className="mt-1 text-2xl font-bold !text-slate-900 dark:!text-white sm:text-3xl">
                                Upcoming Community Events
                            </h2>
                        </div>
                        <Link
                            href="/Events"
                            className="w-fit rounded-lg bg-emerald-600/15 px-3.5 py-2 text-sm font-bold !text-emerald-800 transition hover:bg-emerald-600 hover:!text-white dark:bg-emerald-500/20 dark:!text-emerald-300"
                        >
                            View all events →
                        </Link>
                    </div>

                    {loadingEvents ? (
                        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm !text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:!text-slate-300">
                            Loading upcoming events...
                        </div>
                    ) : upcomingEvents.length === 0 ? (
                        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                            <p className="text-base font-bold !text-slate-800 dark:!text-white">
                                No upcoming events available right now
                            </p>
                            <Link
                                href="/create-event"
                                className="inline-flex rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-xs font-bold !text-white"
                            >
                                + Create First Event
                            </Link>
                        </div>
                    ) : (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {upcomingEvents.map((event) => (
                                <HomeEventCard key={event._id} event={event} />
                            ))}
                        </div>
                    )}
                </section>

                {/* Workflow Section */}
                <section className="space-y-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                                Simple Process
                            </span>
                            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                                How JoinForGood Works
                            </h2>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Built for fast discovery, participation, and event creation.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-3">
                        {HIGHLIGHTS.map((item) => (
                            <div
                                key={item.step}
                                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div
                                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-xs font-extrabold !text-white shadow-sm`}
                                    >
                                        {item.step}
                                    </div>
                                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold !text-emerald-700 dark:bg-emerald-950 dark:!text-emerald-300">
                                        {item.badge}
                                    </span>
                                </div>
                                <h3 className="mt-4 text-lg font-bold !text-slate-900 group-hover:!text-emerald-700 dark:!text-white dark:group-hover:!text-emerald-300">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed !text-slate-600 dark:!text-slate-300">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Categories Section */}
                <section className="space-y-5 rounded-3xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-cyan-50 p-6 shadow-xs dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:p-8">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                Explore By Cause
                            </span>
                            <h2 className="mt-0.5 text-xl font-bold !text-slate-900 dark:!text-white sm:text-2xl">
                                Popular Event Categories
                            </h2>
                        </div>
                        <Link
                            href="/Events"
                            className="text-sm font-bold !text-emerald-700 hover:underline dark:!text-emerald-300"
                        >
                            View all events →
                        </Link>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        {CATEGORIES.map((category) => (
                            <Link
                                key={category}
                                href={`/Events?type=${encodeURIComponent(category)}`}
                                className="rounded-xl border border-emerald-200/80 bg-white px-4 py-2 text-sm font-semibold !text-slate-800 shadow-2xs transition hover:-translate-y-0.5 hover:border-emerald-500 hover:bg-gradient-to-r hover:from-emerald-600 hover:to-teal-600 hover:!text-white dark:border-slate-700 dark:bg-slate-800 dark:!text-slate-200"
                            >
                                {category}
                            </Link>
                        ))}
                    </div>
                </section>

                {/* Static Gallery Section */}
                <section className="space-y-6">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                                Moments in Action
                            </span>
                            <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                                Community Service Gallery
                            </h2>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                            Snapshots from local cleanups, tree plantations, and relief drives.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {GALLERY_ITEMS.map((item) => (
                            <div
                                key={item.title}
                                className="group relative h-60 overflow-hidden rounded-2xl border border-emerald-100 bg-slate-900 shadow-sm dark:border-slate-700"
                            >
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
                                <span className="absolute left-3.5 top-3.5 rounded-full bg-emerald-600/90 px-3 py-1 text-xs font-bold !text-white">
                                    {item.tag}
                                </span>
                                <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                                    <h3 className="text-base font-bold !text-white">{item.title}</h3>
                                    <p className="text-xs !text-emerald-100/90">
                                        {item.location}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Banner Section */}
                <section className="relative overflow-hidden rounded-3xl border border-emerald-300/30 bg-slate-950 px-6 py-12 text-white shadow-xl sm:px-10">
                    <img
                        src={BANNER_IMAGE}
                        alt="Community volunteers preparing donation boxes"
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-emerald-950/85 to-teal-900/85" />

                    <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-xl space-y-2">
                            <span className="inline-block rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold !text-emerald-300">
                                Lead a Movement
                            </span>
                            <h2 className="text-2xl font-extrabold !text-white sm:text-3xl">
                                Have a community initiative in mind?
                            </h2>
                            <p className="text-sm leading-relaxed !text-emerald-100/90 sm:text-base">
                                Publish your event in minutes, set a schedule, and invite
                                dedicated volunteers from your neighborhood to join.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Link
                                href="/create-event"
                                className="rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 px-5 py-3 text-sm font-bold !text-slate-950 shadow-md transition hover:brightness-105"
                            >
                                Start an Event
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold !text-white backdrop-blur-xs transition hover:bg-white/20"
                            >
                                Join as Volunteer
                            </Link>
                        </div>
                    </div>
                </section>

                {/* Newsletter Section */}
                <section className="rounded-3xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-teal-50 px-6 py-10 shadow-sm dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-slate-800 sm:px-10">
                    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                        <div className="max-w-lg space-y-1.5">
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                Stay Updated
                            </span>
                            <h2 className="text-2xl font-extrabold !text-slate-900 dark:!text-white">
                                Subscribe to Community Updates
                            </h2>
                            <p className="text-sm !text-slate-600 dark:!text-slate-300">
                                Get weekly updates on upcoming cleanups, relief drives, and
                                volunteer opportunities near you.
                            </p>
                        </div>

                        <form
                            onSubmit={handleNewsletterSubmit}
                            className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row"
                        >
                            <input
                                type="email"
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                                placeholder="Enter your email address"
                                className="flex-1 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm !text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:!text-white"
                            />
                            <button
                                type="submit"
                                className="rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold !text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700"
                            >
                                Subscribe
                            </button>
                        </form>
                    </div>
                    {subscribed && (
                        <p className="mt-3 text-xs font-semibold !text-emerald-700 dark:!text-emerald-300">
                            Thanks for subscribing to JoinForGood community updates.
                        </p>
                    )}
                </section>
            </div>
        </div>
    );
}