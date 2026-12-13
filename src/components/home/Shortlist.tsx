import Image from 'next/image';
import { stillUrl } from '@/components/media/Picture';
import { Phone } from './Phone';
import s from './Shortlist.module.css';

export function Shortlist() {
  return (
    <div className={s.stage}>
      <div className={s.files}>
        <div className={s.back} />
        <div className={s.paper} />
        <div className={s.cover} />
        <div className={s.pencil} />
      </div>
      <div className={s.shadow} />
      <Phone className={s.phone} screenClassName={s.screen}>
        <Image src={stillUrl('/work-media/folio/home-hero--phone', 780)} width={780} height={1688}
          alt="" unoptimized loading="eager" fetchPriority="low" draggable={false} />
        <Image className={s.pay} src="/identity/intro/folio-pay.webp" width={780} height={1110}
          alt="" unoptimized loading="eager" fetchPriority="low" draggable={false} />
      </Phone>
    </div>
  );
}
