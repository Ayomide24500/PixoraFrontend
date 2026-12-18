import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { dropdownVariants } from "./animationVariants";

type AnimatedDropdownProps = {
  open: boolean;
  children: ReactNode;
  className: string;
  role?: "menu" | "listbox" | "dialog";
  label?: string;
  id?: string;
};

export function AnimatedDropdown({ open, children, className, role, label, id }: AnimatedDropdownProps) {
  const reduceMotion = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          key="animated-dropdown"
          id={id}
          role={role}
          aria-label={label}
          variants={dropdownVariants}
          initial={reduceMotion ? false : "closed"}
          animate="open"
          exit="closed"
          transition={reduceMotion ? { duration: 0 } : undefined}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
