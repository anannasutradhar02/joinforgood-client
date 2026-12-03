"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);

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
        return () => {
            active = false;
        };
    }, [pathname]);

    async function handleLogout() {
        try {
            await authClient.signOut();
        } catch { }
        localStorage.removeItem("joinforgood_token");
        localStorage.removeItem("token");
        setUser(null);
        setMenuOpen(false);
        router.push("/login");
        router.refresh();
    }

    const navLinks = [
        { href: "/", label: "Home" },
        { href: "/Events", label: "Upcoming Events" },
        { href: "/create-event", label: "Create Event" },
        ...(user
            ? [
                { href: "/my-events", label: "My Events" },
                { href: "/joined-events", label: "Joined Events" },
            ]
            : []),
    ];

    return (
        <header className="sticky top-0 z-40 border-b border-emerald-100/80 bg-white/90 backdrop-blur-md">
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
                        <span className="bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-700 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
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
                                        ? "bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-700"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        <>
                            <Link
                                href="/my-events"
                                className="flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/60 py-1 pl-1.5 pr-3 transition hover:border-emerald-400"
                            >
                                {user.image ? (
                                    <img
                                        src={user.image}
                                        alt={user.name || "User"}
                                        className="h-7 w-7 rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-xs font-bold text-white">
                                        {(user.name || user.email || "U")[0].toUpperCase()}
                                    </span>
                                )}
                                <span className="max-w-[130px] truncate text-xs font-semibold text-slate-700">
                                    {user.name || user.email}
                                </span>
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                Login
                            </Link>
                            <Link
                                href="/register"
                                className="rounded-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:from-emerald-700 hover:to-cyan-700"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen((prev) => !prev)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden"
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

            {menuOpen && (
                <div className="border-t border-slate-100 bg-white px-4 py-4 space-y-3 md:hidden">
                    <div className="flex flex-col gap-1">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                        {user ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full rounded-lg bg-red-50 py-2 text-xs font-semibold text-red-700"
                            >
                                Logout ({user.name || user.email})
                            </button>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex-1 rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-slate-700"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    onClick={() => setMenuOpen(false)}
                                    className="flex-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 py-2 text-center text-xs font-semibold text-white"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}