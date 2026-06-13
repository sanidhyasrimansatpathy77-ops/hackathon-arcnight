import { motion } from "framer-motion";

export default function AnimatedCard({ children, className = "", onClick, hover = true }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={hover ? { scale: 1.02, y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.98 } : undefined}
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border transition-shadow duration-200 ${hover ? "hover:shadow-md" : ""} ${className}`}
    >
      {children}
    </motion.div>
  );
}
