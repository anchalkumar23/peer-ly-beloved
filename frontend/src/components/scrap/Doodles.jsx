import { motion } from "framer-motion";

const DOODLES = {
  star: "M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z",
  heart: "M12 21s-7.5-4.6-9.5-9.2C1 8 3.5 4.5 7 4.5c2 0 3.6 1.2 5 3 1.4-1.8 3-3 5-3 3.5 0 6 3.5 4.5 7.3C19.5 16.4 12 21 12 21z",
  swirl: "M4 14c0-5 4-9 9-9 4 0 7 3 7 6.5S17 18 14 18s-5-2-5-4.5 2-4 4-4 3 1.5 3 3",
  zig: "M2 16l4-8 4 8 4-8 4 8 4-8",
  arrow: "M3 18c5-1 10-6 14-13m0 0l-6 1m6-1l1 6",
  burst: "M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M5 19l3.5-3.5M15.5 8.5L19 5",
};

export const Doodle = ({ kind = "star", className = "", color = "#1E1E24", fill = "none", delay = 0, size = 40, rotate = 0, float = true }) => (
  <motion.svg
    aria-hidden
    viewBox="0 0 24 24"
    width={size}
    height={size}
    className={`${float ? "animate-floaty" : ""} pointer-events-none ${className}`}
    style={{ "--r": `${rotate}deg` }}
    initial={{ opacity: 0, scale: 0.4 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, type: "spring", stiffness: 260, damping: 18 }}
  >
    <motion.path
      d={DOODLES[kind]}
      fill={fill}
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ delay: delay + 0.1, duration: 1.1, ease: "easeInOut" }}
    />
  </motion.svg>
);
