import { motion, useReducedMotion } from "framer-motion";

export default function ScrollReveal({ children, className = "" }) {
  const reducedMotion = useReducedMotion();
  const MotionDiv = motion.div;

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <MotionDiv
      className={className}
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
    >
      {children}
    </MotionDiv>
  );
}

