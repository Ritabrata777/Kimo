import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../lib/motion';

export function CustomCursor() {
  const reduced = usePrefersReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>('');
  const [active, setActive] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);

  useEffect(() => {
    if (reduced) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const moveRingX = gsap.quickTo(ring, 'x', { duration: 0.32, ease: 'power3.out' });
    const moveRingY = gsap.quickTo(ring, 'y', { duration: 0.32, ease: 'power3.out' });
    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power2.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: MouseEvent) => {
      if (!visible) setVisible(true);
      moveRingX(e.clientX);
      moveRingY(e.clientY);
      moveDotX(e.clientX);
      moveDotY(e.clientY);

      const target = e.target as HTMLElement | null;
      const cursorHost = target?.closest('[data-cursor]') as HTMLElement | null;
      if (cursorHost) {
        const nextLabel = cursorHost.getAttribute('data-cursor') || '';
        setLabel(nextLabel);
        setActive(true);
      } else {
        setLabel('');
        setActive(Boolean(target?.closest('a, button, [role="button"], input[type="range"]')));
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [reduced, visible]);

  if (reduced) return null;

  return (
    <div
      aria-hidden="true"
      className={`kimo-cursor pointer-events-none fixed inset-0 z-[100] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,background-color,border-color] duration-200 flex items-center justify-center ${
          label
            ? 'h-14 w-14 border-[#d4ab5c] bg-[#0b0b0c]/75 backdrop-blur-sm'
            : active
              ? 'h-9 w-9 border-[#d4ab5c]/80'
              : 'h-6 w-6 border-[#ecebe6]/30'
        }`}
      >
        {label ? (
          <span className="font-mono text-[9px] font-medium tracking-[0.14em] text-[#d4ab5c] uppercase">
            {label}
          </span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        className={`fixed top-0 left-0 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4ab5c] transition-opacity duration-150 ${
          label ? 'opacity-0' : 'opacity-100'
        }`}
      />
    </div>
  );
}
