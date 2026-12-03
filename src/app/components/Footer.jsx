import Link from "next/link";

export default function Footer() {
    return (
        <footer className="mt-16 border-t border-slate-800 bg-gradient-to-b from-slate-900 via-slate-950 to-black text-slate-300">
            <div className="mx-auto max-w-6xl px-4 py-12">
                <div className="grid gap-10 md:grid-cols-4">
                    <div className="space-y-4 md:col-span-2">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-lg shadow-emerald-500/20">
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
                            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                                JoinForGood
                            </span>
                        </Link>
                        <p className="max-w-md text-sm leading-relaxed text-slate-400">
                            Empowering local volunteers and organizers to build cleaner,
                            greener, and more connected communities through meaningful
                            action drives.
                        </p>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                            Navigation
                        </h3>
                        <ul className="space-y-2 text-sm">
                            <li>
                                <Link href="/" className="transition hover:text-white">
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link href="/Events" className="transition hover:text-white">
                                    Upcoming Events
                                </Link>
                            </li>
                            <li>
                                <Link href="/create-event" className="transition hover:text-white">
                                    Create an Event
                                </Link>
                            </li>
                            <li>
                                <Link href="/login" className="transition hover:text-white">
                                    Sign In
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-teal-400">
                            Community Focus
                        </h3>
                        <ul className="space-y-2 text-sm text-slate-400">
                            <li>Neighborhood Cleanup</li>
                            <li>Tree Plantation Drives</li>
                            <li>Food & Blood Donations</li>
                            <li>Public Awareness</li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
                    <p>© 2026 JoinForGood. All rights reserved.</p>
                    <p className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text font-medium text-transparent">
                        Built for community impact
                    </p>
                </div>
            </div>
        </footer>
    );
}