'use client';

import { useState, type ReactNode } from 'react';

export function MetricsDeck({ className, children }: { className: string; children: ReactNode }) {
  const [switched, setSwitched] = useState(false);
  return (
    <fieldset
      className={className}
      data-switched={switched ? '' : undefined}
      onChange={() => {
        if (!switched) setSwitched(true);
      }}
    >
      {children}
    </fieldset>
  );
}
