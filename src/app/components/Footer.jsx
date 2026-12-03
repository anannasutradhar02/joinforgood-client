import Link from "next/link";

export default function Footer() {
    return (
        <footer className="relative mt-16 border-t border-emerald-500/20 bg-gradient-to-b from-slate-900/90 via-slate-950/88 to-slate-950/95 text-slate-300 backdrop-blur-sm">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />

            <div className="mx-auto max-w-6xl px-4 py-14">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="space-y-4 md:col-span-5">
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 text-slate-950 shadow-md shadow-emerald-500/20">
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    className="h-5 w-5"
                                    stroke="currentColor"
                                    strokeWidth="2.3"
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
                                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-xl font-extrabold tracking-tight text-transparent">
                                    JoinForGood
                                </span>
                                <span className="block text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                                    Social Development Platform
                                </span>
                            </div>
                        </Link>

                        <p className="max-w-sm text-sm leading-relaxed text-slate-300/80">
                            Connecting local volunteers and changemakers to organize community drives,
                            winter relief, cleanups, and social impact initiatives.
                        </p>

                        <div className="flex items-center gap-2.5 pt-1">
                            <a
                                href="https://x.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Follow JoinForGood on X"
                                title="X"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/75 text-slate-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>

                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Follow JoinForGood on Facebook"
                                title="Facebook"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/75 text-slate-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
                            >
                                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V12H8v3h2v7h3v-7h2.2l.8-3H13v-2.5c0-.28.22-.5.5-.5Z" />
                                </svg>
                            </a>

                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Follow JoinForGood on Instagram"
                                title="Instagram"
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/75 text-slate-300 transition hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
                            >
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                                </svg>
                            </a>
                        </div>
                    </div>

                    <div className="md:col-span-3">
                        <h3 className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                            Explore
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm">
                            <li>
                                <Link
                                    href="/"
                                    className="text-slate-300/80 transition hover:text-emerald-300"
                                >
                                    Home
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/Events"
                                    className="text-slate-300/80 transition hover:text-emerald-300"
                                >
                                    Upcoming Events
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/create-event"
                                    className="text-slate-300/80 transition hover:text-emerald-300"
                                >
                                    Create Event
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/my-events"
                                    className="text-slate-300/80 transition hover:text-emerald-300"
                                >
                                    Manage Events
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div className="md:col-span-4">
                        <h3 className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                            Community Desk
                        </h3>
                        <ul className="mt-4 space-y-2.5 text-sm text-slate-300/80">
                            <li className="font-semibold text-white">Dhaka, Bangladesh</li>
                            <li>hello@joinforgood.org</li>
                            <li>+880 1700-000000</li>
                            <li>
                                <Link
                                    href="/joined-events"
                                    className="font-medium text-emerald-300 transition hover:text-emerald-200"
                                >
                                    Joined Events →
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row">
                    <p>© 2026 JoinForGood. All rights reserved.</p>
                    <p>Built for local social impact and community volunteering.</p>
                </div>
            </div>
        </footer>
    );
}