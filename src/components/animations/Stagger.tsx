import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { staggerItemVariants, staggerVariants } from "./animationVariants";

export const StaggerContainer = ({ children, className, ...props }: HTMLMotionProps<"div"> & { children: ReactNode }) => {
  const reduceMotion = useReducedMotion();
  return <motion.div {...props} variants={staggerVariants} initial={reduceMotion ? false : "initial"} animate="animate" transition={reduceMotion ? { duration: 0, staggerChildren: 0 } : props.transition} className={className}>{children}</motion.div>;
};

export const StaggerItem = ({ children, className, ...props }: HTMLMotionProps<"div">) => {
  const reduceMotion = useReducedMotion();
  return <motion.div variants={staggerItemVariants} initial={reduceMotion ? false : undefined} transition={reduceMotion ? { duration: 0 } : undefined} className={className} {...props}>{children}</motion.div>;
};
