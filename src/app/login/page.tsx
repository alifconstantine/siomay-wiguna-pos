"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { motion } from "motion/react";
import { api } from "@convex/_generated/api";
import { ArrowRightIcon, WigunaEmblem } from "@/components/Icons";
import { STAFF_TOKEN_KEY } from "@/lib/format";

export default function StaffLoginPage() {
  const router = useRouter();
  const loginStaff = useMutation(api.auth.loginStaff);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [savedToken, setSavedToken] = useState<string | undefined>(undefined);
  useEffect(() => {
    const t = localStorage.getItem(STAFF_TOKEN_KEY);
    if (t) setSavedToken(t);
  }, []);

  const existingSession = useQuery(
    api.auth.getSession,
    savedToken ? { token: savedToken } : "skip"
  );

  useEffect(() => {
    if (existingSession) {
      router.replace("/pos");
    }
  }, [existingSession, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Masukkan email dan kata sandi staf terdaftar.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await loginStaff({ email: email.trim(), password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      localStorage.setItem(STAFF_TOKEN_KEY, res.token);
      router.push("/pos");
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
      >
        <div className="login-brand">
          <div className="brand-emblem">
            <WigunaEmblem />
          </div>
          <div>
            <h1>Masuk POS Staf</h1>
            <p>Siomay Wiguna — Operasional Kedai</p>
          </div>
        </div>

        <form className="login-form" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="staffEmail">Email Staf</label>
            <input
              id="staffEmail"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan email terdaftar"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="staffPassword">Kata Sandi</label>
            <input
              id="staffPassword"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan kata sandi"
              required
            />
          </div>

          {error && <div className="login-error">{error}</div>}

          <button
            type="submit"
            className="btn-primary btn-block"
            disabled={submitting}
          >
            <span>{submitting ? "Memverifikasi..." : "Masuk ke POS"}</span>
            <ArrowRightIcon />
          </button>
        </form>

        <p className="login-note">
          Hanya email staf terverifikasi Siomay Wiguna yang dapat masuk ke
          sistem POS.
        </p>
      </motion.div>

      <Link href="/" className="login-back-link">
        ← Kembali ke Halaman Pemesanan
      </Link>
    </main>
  );
}
