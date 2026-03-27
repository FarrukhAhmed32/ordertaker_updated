import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Outlet, useLocation } from 'react-router-dom';
import { pageTransition } from '../motion/variants';

export function AnimatedLayout() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const variants = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1, transition: { duration: 0.2 } },
        exit: { opacity: 0, transition: { duration: 0.15 } },
      }
    : pageTransition;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        className="app-page-shell"
        initial="initial"
        animate="animate"
        exit="exit"
        variants={variants}
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
}
