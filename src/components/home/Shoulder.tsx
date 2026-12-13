'use client';

import Image from 'next/image';
import s from './Clinic.module.css';

// Keep the spine visible until the entire movement is decoded. The still
// is also the fallback if a browser can't decode the frame sheet.
export function Shoulder() {
  return (
    <div className={s.study}>
      <div className={s.sequence}>
        <picture>
          <source media="(max-width: 620px)" srcSet="/identity/intro/shoulder-motion-512.webp" />
          <Image src="/identity/intro/shoulder-motion-800.webp" width={3200} height={2700}
            unoptimized alt="" draggable={false} loading="eager"
            onLoad={({ currentTarget }) => { if (currentTarget.naturalWidth) currentTarget.dataset.ready = ''; }} />
        </picture>
      </div>
      <div className={s.transport}>
        <i className={s.pause} />
        <div className={s.rail}><i /></div>
      </div>
    </div>
  );
}
