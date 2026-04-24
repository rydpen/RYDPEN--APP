import { motion } from "framer-motion";
import { ReactNode } from "react";

/**
 * Lightweight fade-in for route transitions. We deliberately keep the
 * animation short and skip vertical translation so content is visible
 * immediately on mount — long transitions were making pages appear
 * blank until refresh.
 */
const PageTransition = ({ children }: { children: ReactNode }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.18, ease: "easeOut" }}
    style={{ minHeight: "100vh" }}
  >
    {children}
  </motion.div>
);

export default PageTransition;
