import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, Shield, ArrowRight } from "lucide-react";
import { authVerifyEmail } from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser, user } = useAuth();

  const tokenParam = searchParams.get("token") || "";
  const emailParam = searchParams.get("email") || user?.email || "";

  const [email, setEmail] = useState(emailParam);
  const [otp, setOtp] = useState("");
  const [status, setStatus] = useState<
    "idle" | "verifying" | "success" | "error"
  >(tokenParam ? "verifying" : "idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!tokenParam) return;
    let active = true;
    (async () => {
      try {
        const res = await authVerifyEmail({ token: tokenParam });
        if (res instanceof Error) throw res;
        if (!active) return;
        await refreshUser();
        setStatus("success");
        setMessage(res.message);
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setMessage(getApiErrorMessage(err));
      }
    })();
    return () => {
      active = false;
    };
  }, [tokenParam, refreshUser]);

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("verifying");
    setMessage("");
    try {
      const res = await authVerifyEmail({
        email: email.trim(),
        otp: otp.trim(),
      });
      if (res instanceof Error) throw res;
      await refreshUser();
      setStatus("success");
      setMessage(res.message);
    } catch (err) {
      setStatus("error");
      setMessage(getApiErrorMessage(err));
    }
  };

  return (
    <div className="min-h-screen bg-pixora-dark text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-pixora-card border border-pixora-border rounded-2xl p-6 sm:p-8 shadow-2xl animate-fade-in-up">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black tracking-wider">
            PIX<span className="text-pixora-gold">ORA</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">Email Verification</p>
        </div>

        {status === "verifying" && (
          <div className="text-center py-8 space-y-3">
            <Loader2 className="w-8 h-8 text-pixora-gold animate-spin mx-auto" />
            <p className="text-sm text-gray-300">
              Verifying your email address...
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h2 className="text-lg font-bold">Email Verified!</h2>
            <p className="text-xs text-gray-400">{message}</p>
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-3 bg-pixora-gold hover:bg-pixora-goldHover text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {status !== "verifying" && status !== "success" && (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="w-12 h-12 bg-pixora-gold/10 border border-pixora-gold/30 rounded-full flex items-center justify-center mx-auto text-pixora-gold">
              <Shield className="w-6 h-6" />
            </div>

            {status === "error" && message && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {message}
              </div>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-control text-sm"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">
                6-Digit Verification Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="form-control text-center tracking-[0.5em] text-lg font-bold"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-pixora-gold hover:bg-pixora-goldHover text-black font-bold text-xs rounded-xl"
            >
              Verify Email
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default VerifyEmailPage;
