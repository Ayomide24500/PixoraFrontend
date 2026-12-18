import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Lock, CheckCircle2, Loader2 } from "lucide-react";
import { authResetPassword } from "@/api";
import { getApiErrorMessage } from "@/api/client";

const ResetPasswordPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg("Password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }
    if (!token) {
      setErrorMsg("Missing reset token.");
      return;
    }

    setSubmitting(true);
    try {
      const apiResult1 = await authResetPassword({ token, newPassword });
      if (apiResult1 instanceof Error) throw apiResult1;
      setSuccess(true);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-pixora-dark text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-pixora-card border border-pixora-border rounded-2xl p-6 sm:p-8 shadow-2xl animate-fade-in-up">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black tracking-wider">
            PIX<span className="text-pixora-gold">ORA</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">Reset Your Password</p>
        </div>

        {success ? (
          <div className="text-center space-y-4 py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
            <h2 className="text-lg font-bold">Password Reset Complete</h2>
            <p className="text-xs text-gray-400">
              You can now sign in with your new password.
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full py-3 bg-pixora-gold hover:bg-pixora-goldHover text-black font-bold text-xs rounded-xl"
            >
              Return to Pixora Home
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="form-control !pl-10 text-sm"
                  placeholder="At least 8 characters"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="form-control !pl-10 text-sm"
                  placeholder="Repeat password"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-pixora-gold hover:bg-pixora-goldHover text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Reset Password</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
