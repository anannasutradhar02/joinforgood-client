"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useTheme } from "./ThemeProvider";

function ThemeToggleButton({ theme, onToggle }) {
    const isDark = theme === "dark";

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${isDark
                ? "border-emerald-500/30 bg-slate-800 text-amber-300 hover:bg-slate-700"
                : "border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100"
                }`}
        >
            {isDark ? (
                <>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364-.707-.707M6.343 6.343l-.707-.707m12.728 0-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"
                        />
                    </svg>
                    <span className="hidden sm:inline">Light</span>
                </>
            ) : (
                <>
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"
                        />
                    </svg>
                    <span className="hidden sm:inline">Dark</span>
                </>
            )}
        </button>
    );
}

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { theme, toggleTheme } = useTheme();
    const [user, setUser] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        let active = true;

        async function loadSession() {
            try {
                const { data } = await authClient.getSession();
                if (active) setUser(data?.user || null);
            } catch {
                if (active) setUser(null);
            }
        }

        loadSession();
        setProfileOpen(false);
        setMenuOpen(false);

        return () => {
            active = false;
        };
    }, [pathname]);

    useEffect(() => {
        function handleOutsideClick(e) {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setProfileOpen(false);
            }
        }
        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    async function handleLogout() {
        try {
            await authClient.signOut();
        } catch { }
        localStorage.removeItem("joinforgood_token");
        localStorage.removeItem("token");
        setUser(null);
        setProfileOpen(false);
        setMenuOpen(false);
        router.push("/login");
        router.refresh();
    }

    const displayName = user?.name || user?.email || "User";
    const initialLetter = (displayName[0] || "U").toUpperCase();

    const baseNavLinks = [
        { href: "/", label: "Home" },
        { href: "/Events", label: "Upcoming Events" },
    ];

    const authNavLinks = [
        { href: "/joined-events", label: "Joined Events" },
        { href: "/my-events", label: "My Events" },
    ];

    const navLinks = user ? [...baseNavLinks, ...authNavLinks] : baseNavLinks;

    const profileDropdownLinks = [
        { href: "/create-event", label: "Create Event" },
        { href: "/my-events", label: "My Events" },
        { href: "/joined-events", label: "Joined Events" },
    ];

    return (
        <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
                <Link href="/" className="group flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-md shadow-emerald-600/20 transition group-hover:scale-105">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            className="h-5 w-5"
                            stroke="currentColor"
                            strokeWidth="2.2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 21s-7-4.35-9.33-8.28A5.5 5.5 0 0 1 12 6.64a5.5 5.5 0 0 1 9.33 6.08C19 16.65 12 21 12 21Z"
                            />
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 12h6M12 9v6"
                            />
                        </svg>
                    </span>
                    <div className="leading-tight">
                        <span className="bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 bg-clip-text text-xl font-extrabold tracking-tight text-transparent dark:from-emerald-400 dark:via-teal-300 dark:to-cyan-300">
                            JoinForGood
                        </span>
                        <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                            Impact Network
                        </span>
                    </div>
                </Link>

                <nav className="hidden items-center gap-1 md:flex">
                    {navLinks.map((item) => {
                        const isActive =
                            item.href === "/"
                                ? pathname === "/"
                                : pathname?.startsWith(item.href);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${isActive
                                    ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-2.5 md:flex">
                    <ThemeToggleButton theme={theme} onToggle={toggleTheme} />

                    {user ? (
                        <>
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setProfileOpen((prev) => !prev)}
                                    title={displayName}
                                    aria-label={displayName}
                                    className="group relative flex items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50/70 p-1 pr-2.5 transition hover:border-emerald-400 dark:border-emerald-800/70 dark:bg-emerald-950/50"
                                >
                                    {user.image ? (
                                        <img
                                            src={user.image}
                                            alt={displayName}
                                            title={displayName}
                                            className="h-8 w-8 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span
                                            title={displayName}
                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-xs font-bold text-white"
                                        >
                                            {initialLetter}
                                        </span>
                                    )}
                                    <svg
                                        className={`h-4 w-4 text-slate-600 transition-transform dark:text-slate-300 ${profileOpen ? "rotate-180" : ""
                                            }`}
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m19 9-7 7-7-7" />
                                    </svg>

                                    <span className="pointer-events-none absolute -bottom-9 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100 dark:bg-slate-700">
                                        {displayName}
                                    </span>
                                </button>

                                {profileOpen && (
                                    <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200/90 bg-white py-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                                        <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
                                            <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                                                {displayName}
                                            </p>
                                            {user.email && (
                                                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                    {user.email}
                                                </p>
                                            )}
                                        </div>

                                        {profileDropdownLinks.map((item) => (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setProfileOpen(false)}
                                                className="block px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                                            >
                                                {item.label}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-red-950/60 dark:hover:text-red-300"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="rounded-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-cyan-700"
                        >
                            Login
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-2 md:hidden">
                    <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
                    <button
                        type="button"
                        onClick={() => setMenuOpen((prev) => !prev)}
                        className="rounded-lg border border-slate-200 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        aria-label="Toggle menu"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            {menuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </div>

            {menuOpen && (
                <div className="space-y-3 border-t border-slate-100 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 md:hidden">
                    <div className="flex flex-col gap-1">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                {item.label}
                            </Link>
                        ))}

                        {user && (
                            <Link
                                href="/create-event"
                                onClick={() => setMenuOpen(false)}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-slate-800"
                            >
                                Create Event
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                        {user ? (
                            <>
                                <span title={displayName} className="truncate text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    {displayName}
                                </span>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="rounded-lg bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <Link
                                href="/login"
                                onClick={() => setMenuOpen(false)}
                                className="w-full rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 py-2 text-center text-xs font-semibold text-white"
                            >
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}