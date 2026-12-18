import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type FormFeedbackProps = {
  message: string | null;
  tone?: "error" | "success" | "info";
};

const toneClasses = {
  error: "border-rose-500/30 bg-rose-500/10 text-rose-300",
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  info: "border-pixora-gold/30 bg-pixora-gold/10 text-amber-200",
};

export default function FormFeedback({ message, tone = "info" }: FormFeedbackProps) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {message && (
        <motion.div
          key={`${tone}-${message}`}
          role={tone === "error" ? "alert" : "status"}
          initial={reduceMotion ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -3 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs ${toneClasses[tone]}`}
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
