import { useRef, useState, type ReactNode } from 'react';

interface ChalkTipProps {
  label: string;
  children: ReactNode;
}

export function ChalkTip({ label, children }: ChalkTipProps) {
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const popRef = useRef<HTMLSpanElement | null>(null);
  const [coords, setCoords] = useState<{ left: number; top: number }>({ left: 16, top: 16 });

  const updatePosition = () => {
    const trigger = triggerRef.current;
    const pop = popRef.current;
    if (!trigger || !pop) return;
    const rect = trigger.getBoundingClientRect();
    const popW = pop.offsetWidth || 420;
    const popH = pop.offsetHeight || 180;
    const centerX = rect.left + rect.width / 2;
    const left = Math.max(16, Math.min(centerX - popW / 2, window.innerWidth - popW - 16));
    const aboveTop = rect.top - popH - 12;
    const top = aboveTop < 16 ? rect.bottom + 12 : aboveTop;
    setCoords({ left, top });
  };

  return (
    <span
      className="chalk-tip"
      tabIndex={0}
      onMouseEnter={updatePosition}
      onFocus={updatePosition}
    >
      <span ref={triggerRef} className="chalk-tip-trigger">
        {label}
      </span>
      <span
        ref={popRef}
        className="chalk-tip-popover"
        role="tooltip"
        style={{ left: coords.left, top: coords.top }}
      >
        {children}
      </span>
    </span>
  );
}
