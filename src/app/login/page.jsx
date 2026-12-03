"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

export default function LoginPage() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState("");

    const finishLogin = async (userEmail) => {
        if (userEmail) {
            try {
                await syncBackendJwt(userEmail);
            } catch {
                // JWT sync failure should not block UI if session is valid
            }
        }

        await Swal.fire({
            icon: "success",
            title: "Welcome Back",
            text: "Logged in successfully!",
            timer: 1200,
            showConfirmButton: false,
        });

        router.push("/Events");
        router.refresh();
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setError("");

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            const msg = "Please enter a valid email address.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Invalid Email",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

        if (!password.trim()) {
            const msg = "Please enter your password.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Missing Password",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

        setLoading(true);

        try {
            const { data, error: signInError } = await authClient.signIn.email({
                email: trimmedEmail,
                password,
            });

            if (signInError) {
                throw new Error(signInError.message || "Invalid email or password.");
            }

            const loggedInEmail = data?.user?.email || trimmedEmail;
            await finishLogin(loggedInEmail);
        } catch (err) {
            const msg = err?.message || "Could not sign in.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Login Failed",
                text: msg,
                confirmButtonColor: "#059669",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setError("");
        setGoogleLoading(true);

        try {
            const { error: googleError } = await authClient.signIn.social({
                provider: "google",
                callbackURL: "/Events",
            });

            if (googleError) {
                throw new Error(googleError.message || "Google sign-in failed.");
            }
        } catch (err) {
            const msg = err?.message || "Unable to start Google login.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Google Login Error",
                text: msg,
                confirmButtonColor: "#059669",
            });
            setGoogleLoading(false);
        }
    };

    return (
        <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-10">
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                        Sign in to JoinForGood
                    </h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Join community drives or create and manage events.
                    </p>
                </div>

                <form onSubmit={handleEmailLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Email Address
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Password
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                    <span className="text-xs font-medium text-slate-400">OR</span>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={googleLoading}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                    {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
                </button>

                <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
                    New to JoinForGood?{" "}
                    <Link
                        href="/register"
                        className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                    >
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}