"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Swal from "sweetalert2";
import { authClient } from "@/lib/auth-client";
import { syncBackendJwt } from "@/lib/jwtSync";

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

export default function RegisterPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [image, setImage] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [googleLoading, setGoogleLoading] = useState(false);
    const [error, setError] = useState("");

    const validatePassword = (value) => {
        if (value.length < 6) {
            return "Password must be at least 6 characters long.";
        }
        if (!/[A-Z]/.test(value)) {
            return "Password must include at least one uppercase letter.";
        }
        if (!/[a-z]/.test(value)) {
            return "Password must include at least one lowercase letter.";
        }
        if (!PASSWORD_REGEX.test(value)) {
            return "Password must have at least 6 characters, one uppercase letter, and one lowercase letter.";
        }
        return "";
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (!trimmedName) {
            const msg = "Please enter your full name.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Validation Error",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

        if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
            const msg = "Please enter a valid email address.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Validation Error",
                text: msg,
                confirmButtonColor: "#059669",
            });
            return;
        }

        const passwordError = validatePassword(password);
        if (passwordError) {
            setError(passwordError);
            await Swal.fire({
                icon: "error",
                title: "Invalid Password",
                text: passwordError,
                confirmButtonColor: "#059669",
            });
            return;
        }

        setLoading(true);

        try {
            const payload = {
                name: trimmedName,
                email: trimmedEmail,
                password,
                ...(image.trim() ? { image: image.trim() } : {}),
            };

            const { error: signUpError } = await authClient.signUp.email(payload);

            if (signUpError) {
                throw new Error(signUpError.message || "Could not create account.");
            }

            try {
                await syncBackendJwt(trimmedEmail);
            } catch {
                // Continue even if optional JWT sync is deferred
            }

            await Swal.fire({
                icon: "success",
                title: "Registered",
                text: "Welcome to JoinForGood!",
                timer: 1300,
                showConfirmButton: false,
            });

            router.push("/Events");
            router.refresh();
        } catch (err) {
            const msg = err?.message || "Registration failed.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Registration Failed",
                text: msg,
                confirmButtonColor: "#059669",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleRegister = async () => {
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
            const msg = err?.message || "Unable to start Google sign-in.";
            setError(msg);
            await Swal.fire({
                icon: "error",
                title: "Google Sign-In Error",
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
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Register</h1>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        Join community drives or organize social impact events.
                    </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Full Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your full name"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Email Address *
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
                            Profile Photo URL (Optional)
                        </label>
                        <input
                            type="url"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                            placeholder="https://example.com/avatar.jpg"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                            Password *
                        </label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min 6 chars, 1 uppercase & 1 lowercase"
                            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-emerald-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Must have at least 6 characters, 1 uppercase letter, and 1 lowercase letter.
                        </p>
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
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                <div className="my-5 flex items-center gap-3">
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                    <span className="text-xs font-medium text-slate-400">OR</span>
                    <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                </div>

                <button
                    type="button"
                    onClick={handleGoogleRegister}
                    disabled={googleLoading}
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                >
                    {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
                </button>

                <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
                    Already have an account?{" "}
                    <Link
                        href="/login"
                        className="font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}