"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { Reveal } from "@/components/Reveal";
import { login } from "@/lib/api";
import { setToken } from "@/lib/auth";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@subita.studio");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await login(email, password);
      setToken(response.access_token);
      router.push("/admin/videos");
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Reveal>
      <section className="admin-shell">
        <div className="admin-shell__head">
          <p className="kicker">Admin</p>
          <h1 className="page-title">Admin Login</h1>
          <p className="helper-text">Single admin JWT login.</p>
        </div>
        <form className="form-grid" onSubmit={onSubmit}>
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
          {error ? <p className="helper-text">{error}</p> : null}
        </form>
      </section>
    </Reveal>
  );
}
