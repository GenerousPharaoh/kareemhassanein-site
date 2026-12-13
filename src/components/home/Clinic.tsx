import Image from 'next/image';
import s from './Clinic.module.css';

export function Clinic() {
  return (
    <div className={s.stage} data-clinic="">
      <div className={s.machine}>
        <div className={s.shadow} />
        <div className={s.base}>
          <span className={s.front} />
          <span className={s.side} />
        </div>
        <div className={s.lid}>
          <div className={s.screen}>
            <Image className={s.guide} src="/identity/intro/science-ui.webp" width={2208} height={1380}
              alt="" unoptimized draggable={false} loading="eager" />
            <Image className={s.plate} src="/identity/intro/spinal-canal.webp" width={1448} height={1086}
              alt="" unoptimized draggable={false} loading="eager" fetchPriority="high" />
          </div>
        </div>
      </div>
    </div>
  );
}
