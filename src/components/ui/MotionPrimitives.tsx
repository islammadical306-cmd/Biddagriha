import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAppStore } from '../../store/useAppStore';

export const KESTREL_EASE = [0.22, 1, 0.36, 1] as const;

export const KESTREL_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 36,
  mass: 0.65,
};

interface PageTransitionProps {
  routeKey: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Liquid-glass frosted blur dissolve route transition (280ms)
 * using CSS keyframe animation without fill-forwards so no CSS transform/filter
 * containing block traps position:fixed modals after transition.
 */
export const PageTransition: React.FC<PageTransitionProps> = ({
  routeKey,
  children,
  className = '',
}) => {
  const osReduced = useReducedMotion();
  const userReduceMotion = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));

  if (osReduced || userReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div key={routeKey} className={`${className} glass-page-enter`}>
      {children}
    </div>
  );
};

interface ActiveIndicatorProps {
  layoutId: string;
  className?: string;
}

export const AnimatedActiveIndicator: React.FC<ActiveIndicatorProps> = ({
  layoutId,
  className = '',
}) => {
  const osReduced = useReducedMotion();
  const userReduceMotion = useAppStore((s) => Boolean(s.uiPreferences?.reduceMotion));

  if (osReduced || userReduceMotion) {
    return <span className={className} aria-hidden="true" />;
  }

  return (
    <motion.span
      layoutId={layoutId}
      transition={KESTREL_SPRING}
      className={className}
      aria-hidden="true"
    />
  );
};
