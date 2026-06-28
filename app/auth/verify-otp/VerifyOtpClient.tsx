"use client";

import { useState, useRef } from "react";
import { Button, Card, Spinner } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useApi from "../../lib/apiFunctions";
import { handleError } from "../../lib/handleError";
import { useAuthStore, deleteOtpCookie } from "../../lib/store";
import { validatePassword } from "../../lib/passwordValidator";

interface Props {
  email: string;
  type: "signup" | "reset";
}

export function VerifyOtpClient({ email, type }: Props) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"otp" | "reset-password">("otp");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const { post } = useApi();
  const setAuth = useAuthStore((s) => s.setAuth);

  const otpValue = otp.join("");

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (digits.length === 6) {
      setOtp(digits.split(""));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpValue.length < 6) return;
    setLoading(true);
    try {
      const res = await post("v1/auth/verify-otp", { email, otp: otpValue, type });
      await deleteOtpCookie();

      if (type === "signup") {
        await setAuth(res.data.user, res.data.token);
        router.push("/dashboard");
      } else {
        setResetToken(res.data.resetToken);
        setStep("reset-password");
      }
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validatePassword(newPassword);
    if (!validation.isValid) {
      setPasswordErrors(validation.errors);
      return;
    }
    if (newPassword !== confirmPassword) {
      handleError(new Error("Passwords do not match"));
      return;
    }
    setLoading(true);
    try {
      const res = await post("v1/auth/reset-password", {
        email,
        resetToken,
        newPassword,
      });
      await setAuth(res.data.user, res.data.token);
      router.push("/dashboard");
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  if (step === "reset-password") {
    return (
      <Card className="w-full max-w-md">
        <Card.Header className="pb-0 pt-6 px-6 flex-col items-start">
          <h1 className="text-2xl font-bold">Set new password</h1>
          <p className="text-default-500 text-sm mt-1">Choose a strong password</p>
        </Card.Header>
        <Card.Content className="px-6 py-6">
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">New password</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (e.target.value) {
                    setPasswordErrors(validatePassword(e.target.value).errors);
                  } else {
                    setPasswordErrors([]);
                  }
                }}
                placeholder="••••••••"
                required
                autoComplete="new-password"
                className="w-full px-3 py-2 rounded-lg border border-default-300 bg-default-50 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
              />
              {passwordErrors.length > 0 && (
                <ul className="text-xs text-danger space-y-0.5 mt-1">
                  {passwordErrors.map((err) => (
                    <li key={err}>• {err}</li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium">Confirm password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="new-password"
                className={[
                  "w-full px-3 py-2 rounded-lg border bg-default-50 text-sm outline-none focus:ring-2 transition-colors",
                  confirmPassword && confirmPassword !== newPassword
                    ? "border-danger focus:border-danger focus:ring-danger/20"
                    : "border-default-300 focus:border-accent focus:ring-accent/20",
                ].join(" ")}
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              isDisabled={loading || passwordErrors.length > 0}
            >
              {loading ? <Spinner size="sm" /> : "Update password"}
            </Button>
          </form>
        </Card.Content>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <Card.Header className="pb-0 pt-6 px-6 flex-col items-start">
        <h1 className="text-2xl font-bold">Enter verification code</h1>
        <p className="text-default-500 text-sm mt-1">
          We sent a 6-digit code to{" "}
          <span className="font-medium text-foreground">{email || "your email"}</span>
        </p>
      </Card.Header>
      <Card.Content className="px-6 py-6">
        <form onSubmit={handleVerify} className="flex flex-col gap-6">
          <div className="flex gap-2 justify-center" onPaste={handleOtpPaste}>
            {otp.map((digit, i) => (
              <input
                key={i}
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(i, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(i, e)}
                className="w-11 h-12 text-center text-lg font-semibold rounded-lg border border-default-300 bg-default-50 outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-colors"
              />
            ))}
          </div>
          <Button
            type="submit"
            variant="primary"
            className="w-full"
            isDisabled={loading || otpValue.length < 6}
          >
            {loading ? <Spinner size="sm" /> : "Verify code"}
          </Button>
        </form>
        <p className="text-center text-sm text-default-500 mt-4">
          Wrong email?{" "}
          <Link href="/auth/login" className="text-accent hover:underline font-medium">
            Go back
          </Link>
        </p>
      </Card.Content>
    </Card>
  );
}
