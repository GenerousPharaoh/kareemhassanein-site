'use client';

import { useEffect, useRef } from 'react';
import { prefersReducedMotion, subscribeMotionPreference } from '@/lib/useReducedMotion';
import s from './DevicePicker.module.css';

export function DevicePicker({ name }: { name: string }) {
  const picker = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    const field = picker.current;
    const stage = field?.closest('[data-device-preview]')?.querySelector<HTMLElement>('[data-device-stage]');
    if (!field || !stage) return;

    // The radios and CSS handle selection even before hydration. Keep the
    // last natural height so a tap can resize from the exact frame on screen.
    let height = stage.offsetHeight;
    let motion: Animation | undefined;
    const stop = () => {
      motion?.cancel();
      motion = undefined;
    };
    const measure = new ResizeObserver(() => {
      if (!motion) height = stage.offsetHeight;
    });
    measure.observe(stage);
    const switchDevice = () => {
      const from = motion ? stage.offsetHeight : height;
      stop();
      height = stage.offsetHeight;
      if (from === height || prefersReducedMotion()) return;
      motion = stage.animate(
        [{ height: from + 'px', overflow: 'clip' }, { height: height + 'px', overflow: 'clip' }],
        { duration: 260, easing: 'cubic-bezier(.24,.75,.2,1)' },
      );
      motion.onfinish = stop;
    };
    field.addEventListener('change', switchDevice);
    const unsubscribe = subscribeMotionPreference(stop);
    return () => {
      field.removeEventListener('change', switchDevice);
      unsubscribe();
      measure.disconnect();
      stop();
    };
  }, []);

  return (
    <fieldset ref={picker} className={s.devices}>
      <legend className="sr-only">Screen size</legend>
      <label>
        <input type="radio" name={name} value="mobile" className="sr-only" defaultChecked />
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3" /><path d="M11 19h2" /></svg>
        <span className="sr-only">Mobile</span>
      </label>
      <label>
        <input type="radio" name={name} value="desktop" className="sr-only" />
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="2" /><path d="M12 17v4m-5 0h10" /></svg>
        <span className="sr-only">Desktop</span>
      </label>
    </fieldset>
  );
}
