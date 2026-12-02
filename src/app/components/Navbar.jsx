"use client";

import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    // Placeholder auth state; will connect to real auth & JWT later
    const user = null;

    return (
        <header className="sticky top-0 z-50 border-b border-emerald-100 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
                {/* Brand Logo */}
                <Link
                    href="/"
                    className="text-xl font-bold tracking-tight text-emerald-700"
                >
                    JoinForGood
                </Link>

                {/* Desktop Navigation Links */}
                <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
                    <Link href="/" className="transition hover:text-emerald-700">
                        Home
                    </Link>
                    <Link href="/events" className="transition hover:text-emerald-700">
                        Upcoming Events
                    </Link>
                    <Link
                        href="/create-event"
                        className="transition hover:text-emerald-700"
                    >
                        Create Event
                    </Link>
                    <Link
                        href="/joined-events"
                        className="transition hover:text-emerald-700"
                    >
                        Joined Events
                    </Link>
                    <Link href="/my-events" className="transition hover:text-emerald-700">
                        Manage Events
                    </Link>
                </nav>

                {/* Auth Button (Desktop) */}
                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <button
                            type="button"
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link
                            href="/login"
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                        >
                            Login
                        </Link>
                    )}
                </div>

                {/* Mobile Menu Toggle */}
                <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 md:hidden"
                    aria-label="Toggle navigation menu"
                >
                    {isOpen ? "Close" : "Menu"}
                </button>
            </div>

            {/* Mobile Dropdown Menu */}
            {isOpen && (
                <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
                    <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700">
                        <Link
                            href="/"
                            onClick={() => setIsOpen(false)}
                            className="py-1 hover:text-emerald-700"
                        >
                            Home
                        </Link>
                        <Link
                            href="/events"
                            onClick={() => setIsOpen(false)}
                            className="py-1 hover:text-emerald-700"
                        >
                            Upcoming Events
                        </Link>
                        <Link
                            href="/create-event"
                            onClick={() => setIsOpen(false)}
                            className="py-1 hover:text-emerald-700"
                        >
                            Create Event
                        </Link>
                        <Link
                            href="/joined-events"
                            onClick={() => setIsOpen(false)}
                            className="py-1 hover:text-emerald-700"
                        >
                            Joined Events
                        </Link>
                        <Link
                            href="/my-events"
                            onClick={() => setIsOpen(false)}
                            className="py-1 hover:text-emerald-700"
                        >
                            Manage Events
                        </Link>
                        <div className="pt-2">
                            <Link
                                href="/login"
                                onClick={() => setIsOpen(false)}
                                className="inline-block rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                            >
                                Login
                            </Link>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}