import React, { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  X,
  Mail,
  Lock,
  User,
  Phone,
  Shield,
  ArrowRight,
  CheckCircle2,
  Loader2,
  KeyRound,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import {
  authForgotPassword,
  authVerifyEmail,
  authResendVerification,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { modalBackdropVariants, modalPanelVariants } from "@/components/animations/animationVariants";
import FormFeedback from "@/components/animations/FormFeedback";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialView?: "login" | "register" | "verify" | "forgot";
  onSuccess?: () => void;
}

const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  initialView = "login",
  onSuccess,
}) => {
  const [view, setView] = useState<"login" | "register" | "verify" | "forgot">(
    initialView,
  );
  const [role, setRole] = useState<"customer" | "provider">("customer");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { login, register, refreshUser } = useAuth();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setView(initialView);
    setErrorMsg(null);
    setInfoMsg(null);
  }, [initialView, isOpen]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setSubmitting(true);

    try {
      if (view === "register") {
        const res = await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          phone: phone.trim() || undefined,
          role,
        });
        enqueueSnackbar("Account created! Check your email to verify.", {
          variant: "success",
        });
        if (!res.emailConfigured) {
          setInfoMsg(
            "Email service credentials are not configured on the server yet. You can proceed to onboarding or verify once email is configured.",
          );
        }
        setView("verify");
      } else if (view === "login") {
        const signedIn = await login(email.trim(), password);
        enqueueSnackbar(`Welcome back, ${signedIn.fullName}!`, {
          variant: "success",
        });
        onClose();
        if (onSuccess) {
          onSuccess();
        } else {
          navigate("/dashboard");
        }
      } else if (view === "forgot") {
        const resp = await authForgotPassword(email.trim());
        if (resp instanceof Error) throw resp;
        setInfoMsg(resp.message);
        enqueueSnackbar("Password reset instructions processed.", {
          variant: "info",
        });
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpCode.join("").trim();
    if (otp.length !== 6) {
      setErrorMsg("Please enter the full 6-digit verification code.");
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const apiResult1 = await authVerifyEmail({ email: email.trim(), otp });
      if (apiResult1 instanceof Error) throw apiResult1;
      await refreshUser();
      enqueueSnackbar("Email verified successfully! Welcome to Pixora.", {
        variant: "success",
      });
      onClose();
      navigate("/onboarding");
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email.trim()) return;
    setErrorMsg(null);
    try {
      const resp = await authResendVerification(email.trim());
      if (resp instanceof Error) throw resp;
      enqueueSnackbar(resp.message, { variant: "info" });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err));
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) return;
    const newOtp = [...otpCode];
    newOtp[index] = value;
    setOtpCode(newOtp);
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otpCode[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  return (
    <motion.div variants={modalBackdropVariants} initial={reduceMotion ? false : "initial"} animate="animate" exit="exit" transition={reduceMotion ? { duration: 0 } : undefined} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 md:p-6">
      <motion.div variants={modalPanelVariants} initial={reduceMotion ? false : "initial"} animate="animate" exit="exit" transition={reduceMotion ? { duration: 0 } : undefined} className="bg-pixora-card border border-pixora-border/80 p-5 sm:p-7 md:p-8 rounded-2xl max-w-[95%] sm:max-w-md w-full relative shadow-2xl shadow-pixora-gold/10 max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 text-gray-400 hover:text-white transition-colors p-1.5 rounded-lg hover:bg-white/5"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5 sm:mb-6">
          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-wider">
            PIX<span className="text-pixora-gold">ORA</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-xs mx-auto leading-relaxed">
            {view === "login" &&
              "Sign in to access your dashboard and bookings."}
            {view === "register" &&
              "Create your verified creator or client account."}
            {view === "verify" &&
              "Enter the 6-digit confirmation code sent to your email."}
            {view === "forgot" &&
              "Enter your account email to receive a password reset link."}
          </p>
        </div>

        <FormFeedback message={errorMsg} tone="error" />
        <FormFeedback message={infoMsg} tone="info" />

        {view === "login" && (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs sm:text-sm text-gray-300 font-medium">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setInfoMsg(null);
                    setView("forgot");
                  }}
                  className="text-[11px] sm:text-xs text-pixora-gold hover:underline"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-pixora-gold text-black font-semibold rounded-xl text-xs sm:text-sm transition-all hover:bg-pixora-goldHover active:scale-[0.99] shadow-lg shadow-pixora-gold/15 cursor-pointer mt-2 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? "Signing In..." : "Sign In to Pixora"}</span>
            </button>

            <p className="text-center text-xs sm:text-sm text-gray-400 pt-2">
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setView("register");
                }}
                className="text-pixora-gold font-semibold hover:underline"
              >
                Sign up
              </button>
            </p>
          </form>
        )}

        {view === "register" && (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                I want to join as a:
              </label>

              <div className="flex items-center gap-1.5 sm:gap-2 p-1.5 bg-black/50 border border-pixora-border/60 rounded-xl">
                <button
                  type="button"
                  onClick={() => setRole("customer")}
                  className={`flex-1 py-2 sm:py-2.5 px-2 text-[11px] sm:text-xs font-semibold rounded-lg transition-all text-center truncate ${
                    role === "customer"
                      ? "bg-pixora-gold text-black shadow-md shadow-pixora-gold/20"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Client / Customer
                </button>

                <div className="w-px h-6 bg-gradient-to-b from-transparent via-pixora-gold to-transparent shrink-0 opacity-80" />

                <button
                  type="button"
                  onClick={() => setRole("provider")}
                  className={`flex-1 py-2 sm:py-2.5 px-2 text-[11px] sm:text-xs font-semibold rounded-lg transition-all text-center truncate ${
                    role === "provider"
                      ? "bg-pixora-gold text-black shadow-md shadow-pixora-gold/20"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  Visual Creator
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Full Name / Business Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Abolore Studios"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Phone Number (optional)
              </label>
              <div className="relative flex items-center">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-pixora-gold text-black font-semibold rounded-xl text-xs sm:text-sm transition-all hover:bg-pixora-goldHover active:scale-[0.99] shadow-lg shadow-pixora-gold/15 flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              <span>
                {submitting ? "Creating Account..." : "Continue & Verify"}
              </span>
            </button>

            <p className="text-center text-xs sm:text-sm text-gray-400 pt-2">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setView("login");
                }}
                className="text-pixora-gold font-semibold hover:underline"
              >
                Sign in
              </button>
            </p>
          </form>
        )}

        {view === "verify" && (
          <form
            onSubmit={handleVerifySubmit}
            className="space-y-5 sm:space-y-6"
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-pixora-gold/10 border border-pixora-gold/30 rounded-full flex items-center justify-center mx-auto mb-3 text-pixora-gold shadow-md shadow-pixora-gold/10">
                <Shield className="w-6 h-6" />
              </div>
              <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                We sent a verification code to{" "}
                <span className="text-pixora-gold font-semibold block sm:inline mt-0.5 sm:mt-0">
                  {email || "your email"}
                </span>
              </p>
            </div>

            <div className="flex justify-center gap-1.5 sm:gap-2.5 my-2">
              {otpCode.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    otpRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  className="w-9 h-11 sm:w-11 sm:h-12 text-center bg-black/60 border border-pixora-border rounded-xl text-base sm:text-lg font-bold text-white focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-pixora-gold text-black font-semibold rounded-xl text-xs sm:text-sm transition-all hover:bg-pixora-goldHover active:scale-[0.99] shadow-lg shadow-pixora-gold/15 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{submitting ? "Verifying..." : "Verify & Complete"}</span>
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResendOtp}
                className="text-gray-400 hover:text-pixora-gold transition-colors"
              >
                Didn&apos;t receive code?{" "}
                <span className="underline font-medium">Resend</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate("/onboarding");
                }}
                className="text-gray-400 hover:text-white underline"
              >
                Continue to setup
              </button>
            </div>
          </form>
        )}

        {view === "forgot" && (
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-pixora-gold/10 border border-pixora-gold/30 rounded-full flex items-center justify-center mx-auto mb-3 text-pixora-gold">
                <KeyRound className="w-6 h-6" />
              </div>
            </div>
            <div>
              <label className="block text-xs sm:text-sm text-gray-300 mb-1.5 font-medium">
                Account Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-black/60 border border-pixora-border rounded-xl pl-10 pr-3 py-2.5 sm:py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-pixora-gold focus:ring-1 focus:ring-pixora-gold/50 transition-all"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-pixora-gold text-black font-semibold rounded-xl text-xs sm:text-sm transition-all hover:bg-pixora-goldHover flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Send Reset Link</span>
            </button>
            <p className="text-center text-xs text-gray-400 pt-2">
              Remembered your password?{" "}
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setInfoMsg(null);
                  setView("login");
                }}
                className="text-pixora-gold font-semibold hover:underline"
              >
                Back to Sign In
              </button>
            </p>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
};

export default AuthModal;
