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
            <div className={s.guide}>
              <Image src="/identity/intro/neck-guide.webp" width={1920} height={1200} alt=""
                unoptimized draggable={false} loading="eager" fetchPriority="high" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
