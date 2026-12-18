import type { Variants } from "framer-motion";

export const motionTransition = {
  fast: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const },
  page: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
  drawer: { duration: 0.3, ease: [0.22, 1, 0.36, 1] as const },
  modal: { duration: 0.21, ease: [0.22, 1, 0.36, 1] as const },
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: motionTransition.page },
  exit: { opacity: 0, y: -5, transition: { duration: 0.16, ease: "easeIn" } },
};

export const modalBackdropVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: motionTransition.modal },
  exit: { opacity: 0, transition: { duration: 0.16, ease: "easeIn" } },
};

export const modalPanelVariants: Variants = {
  initial: { opacity: 0, scale: 0.98, y: 6 },
  animate: { opacity: 1, scale: 1, y: 0, transition: motionTransition.modal },
  exit: { opacity: 0, scale: 0.985, y: 4, transition: { duration: 0.16, ease: "easeIn" } },
};

export const staggerVariants: Variants = {
  initial: {},
  animate: { transition: { staggerChildren: 0.035, delayChildren: 0.025 } },
};

export const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 7 },
  animate: { opacity: 1, y: 0, transition: motionTransition.fast },
};

export const drawerBackdropVariants: Variants = {
  closed: { opacity: 0, transition: { duration: 0.18 } },
  open: { opacity: 1, transition: motionTransition.drawer },
};

export const drawerVariants: Variants = {
  closed: { x: "-100%", transition: motionTransition.drawer },
  open: { x: 0, transition: motionTransition.drawer },
};

export const dropdownVariants: Variants = {
  closed: { opacity: 0, y: -8, scale: 0.97, transition: { duration: 0.15, ease: "easeIn" } },
  open: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } },
};
