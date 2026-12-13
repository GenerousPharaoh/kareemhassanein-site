import Image from 'next/image';
import { Phone } from './Phone';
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
            <Image className={s.plate} src="/identity/intro/spinal-canal.webp" width={1448} height={1086}
              alt="" unoptimized draggable={false} loading="eager" fetchPriority="high" />
          </div>
        </div>
      </div>
      <div className={s.reader}>
        <Phone className={s.phone}>
          <Image src="/identity/intro/neck-guide.webp" width={540} height={1169}
            alt="" unoptimized loading="eager" draggable={false} />
        </Phone>
      </div>
    </div>
  );
}
