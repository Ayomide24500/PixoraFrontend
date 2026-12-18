import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { pageVariants } from "./animationVariants";

const PageTransition = ({ pageKey, children }: { pageKey: string; children: ReactNode }) => {
  const reduceMotion = useReducedMotion();
  return <AnimatePresence mode="wait" initial={false}>
    <motion.div key={pageKey} variants={pageVariants} initial={reduceMotion ? false : "initial"} animate="animate" exit={reduceMotion ? { opacity: 0, transition: { duration: 0.08 } } : "exit"} className="min-w-0">
      {children}
    </motion.div>
  </AnimatePresence>;
};

export default PageTransition;
