'use client';

import { useId } from 'react';
import { setMotionEnabled, useReducedMotion, useSystemReducedMotion } from '@/lib/useReducedMotion';
import s from './MotionControl.module.css';

export function MotionControl({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const reduced = useReducedMotion();
  const systemReduced = useSystemReducedMotion();
  const description = useId();

  return (
    <span className={`${s.control} ${className}`}>
      <button
        type="button"
        className={s.switch}
        data-compact={compact || undefined}
        title={compact ? (systemReduced ? 'Reduced motion is enabled on your device.' : 'Motion') : undefined}
        role="switch"
        aria-label="Motion"
        aria-checked={!reduced}
        aria-disabled={systemReduced || undefined}
        aria-describedby={systemReduced ? description : undefined}
        onClick={() => { if (!systemReduced) setMotionEnabled(reduced); }}
      >
        {compact ? (
          <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="currentColor">
            <path d={reduced ? 'M6 3l11 7-11 7Z' : 'M5 4h3.2v12H5Zm6.8 0H15v12h-3.2Z'} />
          </svg>
        ) : (
          <>
            <span>Motion</span>
            <span className={s.state} aria-hidden="true">{reduced ? 'Off' : 'On'}</span>
            <span className={s.track} aria-hidden="true"><span /></span>
          </>
        )}
      </button>
      {systemReduced && <span id={description} className="sr-only">Reduced motion is enabled on your device.</span>}
    </span>
  );
}
