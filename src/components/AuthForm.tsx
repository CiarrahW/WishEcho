import React, { useState } from "react";
import { ArrowRight, CloudSun, Sparkles } from "lucide-react";
import type { AgeRange, User } from "../types";
import { ageRangeLabels } from "../utils/echoFilter";

export function AuthForm({
  onLogin,
  onDemo,
}: {
  onLogin: (token: string, user: User) => void;
  onDemo: () => void;
}) {
  const [isLogin, setLogin] = useState(true),
    [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState("");
  const [ageRange, setAge] = useState<AgeRange>("TWENTIES"),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(
        isLogin ? "/api/auth/login" : "/api/auth/signup",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isLogin ? { email, password } : { email, password, name, ageRange },
          ),
        },
      );
      const data = await res.json();
      if (!res.ok || !data.token || !data.user)
        throw new Error(data.error || "Unable to sign in right now.");
      localStorage.setItem("token", data.token);
      onLogin(data.token, data.user);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-layout">
      <section className="auth-intro">
        <div className="brand auth-brand">
          <span className="brand-symbol">
            <CloudSun size={20} />
          </span>{" "}
          WishEcho<span className="brand-dot">.</span>
        </div>
        <div className="auth-orbit" aria-hidden="true">
          <svg viewBox="0 0 250 220" fill="none">
            <circle cx="172" cy="62" r="39" fill="#F4D379" />
            <circle
              cx="172"
              cy="62"
              r="47"
              stroke="#D5B45C"
              strokeDasharray="3 8"
              strokeLinecap="round"
            />
            <path
              d="M44 126c-21 0-32-13-32-27 0-19 14-32 33-32 8-29 29-44 52-44 30 0 52 20 59 44 25-2 41 14 41 34 0 16-13 25-33 25H44Z"
              fill="#FFFEF8"
              stroke="#E2D8BF"
              strokeWidth="1.2"
            />
            <path
              d="M70 156c-15 0-25-9-25-22s11-23 25-23c7-18 22-28 41-28 19 0 35 13 40 29 16-1 28 9 28 23s-12 21-25 21H70Z"
              fill="#DDECF1"
              stroke="#C6DCE2"
              strokeWidth="1.1"
            />
            <path
              d="M37 174c15 12 34 13 54 4m-45 21c20 7 39 5 51-2"
              stroke="#8FAFAC"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="26" cy="30" r="4" fill="#D99F83" />
            <circle cx="208" cy="150" r="4" fill="#A8BBA0" />
            <path
              d="M220 17v18m-9-9h18M15 192v13m-6-6h12"
              stroke="#C7A766"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="auth-copy">
          <span className="eyebrow light">A LITTLE SPACE TO DREAM</span>
          <h1>
            Some dreams
            <br />
            deserve a <i>second</i>
            <br />
            chance.
          </h1>
          <p>
            Reconnect with the wishes you left behind. Discover what resonates,
            and take one small step today.
          </p>
        </div>
        <div className="auth-note">
          <span>01</span> REFLECT <span>02</span> RECONNECT <span>03</span>{" "}
          BEGIN
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand brand">
            <span className="brand-symbol">
              <CloudSun size={20} />
            </span>{" "}
            WishEcho<span className="brand-dot">.</span>
          </div>
          <span className="eyebrow">YOUR LITTLE CORNER</span>
          <h2>{isLogin ? "Welcome back." : "Make it yours."}</h2>
          <p className="muted">
            {isLogin
              ? "Pick up where your dreams left off."
              : "Start capturing wishes and exploring new goals."}
          </p>
          <form className="auth-form" onSubmit={submit}>
            {!isLogin && (
              <>
                <label>
                  Name
                  <input
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Your name"
                  />
                </label>
                <label>
                  Life stage
                  <select
                    value={ageRange}
                    onChange={(e) => setAge(e.target.value as AgeRange)}
                  >
                    {Object.entries(ageRangeLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="primary wide" disabled={busy}>
              {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-switch">
            {isLogin ? "New here?" : "Already a member?"}{" "}
            <button
              onClick={() => {
                setLogin(!isLogin);
                setError("");
              }}
            >
              {isLogin ? "Create an account" : "Sign in"}
            </button>
          </p>
          <div className="separator">
            <span />
            or explore first
            <span />
          </div>
          <button className="secondary wide" onClick={onDemo}>
            <Sparkles size={17} /> Try the interactive demo{" "}
            <ArrowRight size={17} />
          </button>
          <p className="fine-print">
            No account needed. Uses fictional example data.
          </p>
        </div>
      </section>
    </div>
  );
}
