import Image from 'next/image';
import { stillUrl } from '@/components/media/Picture';
import { Phone } from './Phone';
import s from './Shortlist.module.css';

const views = [
  ['role', s.role],
  ['applications', s.applications],
  ['home-hero', s.match],
] as const;

export function Shortlist() {
  return (
    <div className={s.stage} data-folio="">
      {views.map(([name, position]) => (
        <Phone key={name} className={position}>
          <Image src={stillUrl(`/work-media/folio/${name}--phone`, 780)} width={780} height={1688}
            alt="" unoptimized loading="eager" fetchPriority="low" draggable={false} />
        </Phone>
      ))}
    </div>
  );
}
