import { defaultDropAnimationSideEffects } from '@dnd-kit/core';

// One motion language for every reorderable block: neighbours glide out of the way, the lifted block floats above the
// page, and on release it settles into its slot. People who ask the system for less motion get instant moves.
export const MOTION_EASING = 'cubic-bezier(0.2, 0, 0, 1)';
export const SHIFT_DURATION_MS = 200;
export const SETTLE_DURATION_MS = 180;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// How the siblings move while something is dragged over them.
export const shiftTransition = () => (prefersReducedMotion() ? null : { duration: SHIFT_DURATION_MS, easing: MOTION_EASING });

// How the floating copy lands in its new place; the original slot stays faded until it does.
export const settleAnimation = () =>
  prefersReducedMotion()
    ? null
    : {
        duration: SETTLE_DURATION_MS,
        easing: MOTION_EASING,
        sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: '0.35' } } }),
      };

// Lists only move up and down: the lifted block never drifts sideways out of its column.
export const lockToVerticalAxis = ({ transform }) => ({ ...transform, x: 0 });

// The lifted block: slightly raised, with a soft shadow, so it reads as held in the hand.
export const LIFTED_STYLE = {
  boxShadow: '0 12px 28px rgba(31, 41, 55, 0.16), 0 2px 6px rgba(31, 41, 55, 0.08)',
  transform: 'scale(1.015)',
  cursor: 'grabbing',
  borderRadius: 8,
  background: 'var(--sommatic-bg-surface, #ffffff)',
};
