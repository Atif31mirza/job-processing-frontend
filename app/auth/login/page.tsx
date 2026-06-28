"use client";

import { useState } from "react";
import { Button, Card, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import useApi from "../../lib/apiFunctions";
import { handleError } from "../../lib/handleError";
import { useAuthStore } from "../../lib/store";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? "/dashboard";
  const { post } = useApi();
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await post("v1/auth/login", { email, password });
      await setAuth(res.data.user, res.data.token);
      router.push(from);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <Card.Header className="pb-0 pt-6 px-6 flex-col items-start">
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <p className="text-default-500 text-sm mt-1">Sign in to your account</p>
      </Card.Header>
      <Card.Content className="px-6 py-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Password</label>
              <Link
                href="/auth/forgot-password"
                className="text-xs text-accent hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full mt-2"
            isDisabled={loading}
          >
            {loading ? <Spinner size="sm" /> : "Sign in"}
          </Button>
        </form>
        <p className="text-center text-sm text-default-500 mt-4">
          Don&apos;t have an account?{" "}
          <Link href="/auth/signup" className="text-accent hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </Card.Content>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
