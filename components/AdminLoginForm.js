"use client";

import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, Sparkles } from "lucide-react";

export default function AdminLoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      email: formData.get("email"),
      password: formData.get("password"),
    };

    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error || "Invalid credentials.");
      setLoading(false);
      return;
    }

    window.location.href = data.redirectTo || "/admin/dashboard";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(248,221,229,0.7),transparent_20%),linear-gradient(135deg,#fffdf8,#fff7eb)] px-4 py-10">
      <div className="w-full max-w-md rounded-[30px] border border-[#f0dcc0] bg-white/80 p-7 shadow-[0_30px_90px_rgba(92,63,32,0.12)] backdrop-blur-md">
        <div className="mb-6 flex items-center justify-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#f8dde5] via-[#fff7eb] to-[#d4af66] shadow-sm">
            <Sparkles className="h-5 w-5 text-[#7a5e36]" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-[#7a5e36]">AURELIA</p>
            <p className="text-[10px] uppercase tracking-[0.35em] text-[#7a5e36]">atelier</p>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-semibold text-[#292522]">Welcome to Admin Portal</h1>
          <p className="mt-2 text-sm text-[#5c544d]">Sign in to manage your jewellery collection.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#403b39]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="admin@jewellery.com"
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none transition focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#403b39]">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="Enter your password"
                className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 pr-12 text-[#292522] outline-none transition focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7a5e36]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-[#f7c5b1] bg-[#fff1ee] px-3 py-2 text-sm text-[#7c3d33]">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-[#d4af66] via-[#f4d394] to-[#f8dde5] px-4 py-3 text-base font-semibold text-[#2d2724] shadow-[0_15px_35px_rgba(212,175,102,0.35)] transition hover:brightness-[1.02] disabled:cursor-not-allowed disabled:opacity-80"
          >
            <LockKeyhole className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
