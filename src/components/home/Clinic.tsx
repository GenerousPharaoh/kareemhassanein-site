import Image from 'next/image';
import { Shoulder } from './Shoulder';
import s from './Clinic.module.css';

export function Clinic() {
  return (
    <div className={s.stage} data-clinic="">
      <div className={s.tablet}>
        <div className={s.rim} />
        <div className={s.volume} />
        <div className={s.glass}>
          <div className={s.screen}>
            <Image className={s.home} src="/identity/intro/clinic-home.webp" width={1536} height={1152}
              alt="" unoptimized draggable={false} loading="eager" />
            <div className={s.guides}>
              <Image className={s.plate} src="/identity/intro/spinal-canal.webp" width={1448} height={1086}
                alt="" unoptimized draggable={false} loading="eager" fetchPriority="high" />
              <Shoulder />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
