"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";

function NavbarContent() {
    const pathname = usePathname();
    const router = useRouter();
    const dropdownRef = useRef(null);

    const [user, setUser] = useState(null);
    const [menuOpen, setMenuOpen] = useState(false);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        let active = true;

        const loadSession = async () => {
            try {
                const { data } = await authClient.getSession();
                if (!active) return;
                setUser(data?.user || null);
                setImgError(false);
            } catch {
                if (active) setUser(null);
            }
        };

        loadSession();

        return () => {
            active = false;
        };
    }, [pathname]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);
        return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, []);

    const handleLogout = async () => {
        setMenuOpen(false);
        try {
            await authClient.signOut();
        } finally {
            localStorage.removeItem("joinforgood_token");
            localStorage.removeItem("token");
            setUser(null);
            await Swal.fire({
                icon: "success",
                title: "Logged Out",
                text: "You have been logged out successfully.",
                timer: 1200,
                showConfirmButton: false,
            });
            router.push("/login");
            router.refresh();
        }
    };

    const displayName = user?.name || "User";
    const initialLetter = displayName.charAt(0).toUpperCase() || "U";
    const avatarUrl = !imgError ? user?.image || user?.photoURL : "";

    return (
        <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
                <div className="flex items-center gap-6">
                    <Link href="/" className="text-xl font-bold text-emerald-700">
                        JoinForGood
                    </Link>

                    <Link
                        href="/Events"
                        className={`text-sm font-medium transition ${pathname === "/Events"
                            ? "text-emerald-700 font-semibold"
                            : "text-slate-700 hover:text-emerald-700"
                            }`}
                    >
                        Upcoming Events
                    </Link>
                </div>

                <div className="flex items-center gap-3">
                    {user ? (
                        <>
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setMenuOpen((prev) => !prev)}
                                    title={displayName}
                                    className="group relative flex items-center rounded-full border border-emerald-200 p-0.5 focus:outline-none"
                                >
                                    {avatarUrl ? (
                                        <img
                                            src={avatarUrl}
                                            alt={displayName}
                                            onError={() => setImgError(true)}
                                            className="h-9 w-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                                            {initialLetter}
                                        </span>
                                    )}

                                    <span className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow transition-opacity group-hover:opacity-100">
                                        {displayName}
                                    </span>
                                </button>

                                {menuOpen && (
                                    <div className="absolute right-0 z-50 mt-2 w-52 rounded-xl border border-slate-200 bg-white py-1.5 shadow-lg">
                                        <div className="border-b border-slate-100 px-3.5 py-2">
                                            <p className="truncate text-sm font-semibold text-slate-900">
                                                {displayName}
                                            </p>
                                            <p className="truncate text-xs text-slate-500">
                                                {user?.email}
                                            </p>
                                        </div>

                                        <Link
                                            href="/create-event"
                                            onClick={() => setMenuOpen(false)}
                                            className="block px-3.5 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            Create Event
                                        </Link>
                                        <Link
                                            href="/manage-events"
                                            onClick={() => setMenuOpen(false)}
                                            className="block px-3.5 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            Manage Events
                                        </Link>
                                        <Link
                                            href="/joined-events"
                                            onClick={() => setMenuOpen(false)}
                                            className="block px-3.5 py-2 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                                        >
                                            Joined Events
                                        </Link>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={handleLogout}
                                className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}

export default function Navbar() {
    return (
        <Suspense fallback={<div className="h-[61px] w-full border-b border-slate-200 bg-white/95" />}>
            <NavbarContent />
        </Suspense>
    );
}