import Image from 'next/image';
import { stillUrl } from '@/components/media/Picture';
import s from './Shortlist.module.css';

// The curved metal band is tangent to the four rails. All dimensions
// are relative to the width of the device, including the corner radii.
const corners = [[85, 15], [85, 192], [15, 192], [15, 15]].flatMap(([x, y], quadrant) =>
  Array.from({ length: 8 }, (_, i) => {
    const angle = quadrant * 90 + (i + .5) * 11.25;
    const light = Math.cos((angle - 38) * Math.PI / 90);
    return (
      <i key={angle} className={s.arc} style={{
        left: x + 'cqw',
        top: y + 'cqw',
        transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-14.93cqw) rotateX(90deg)`,
        backgroundColor: `hsl(212 12% ${Math.round(52 + 28 * light)}%)`,
      }} />
    );
  }),
);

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
      <div className={s.phone}>
        <div className={s.caseBack} />
        {corners}
        <div className={s.left}><i /><i /><i /></div>
        <div className={s.right}><i /></div>
        <div className={s.top} />
        <div className={s.bottom} />
        <div className={s.glass}>
          <div className={s.screen}>
            <Image src={stillUrl('/work-media/folio/home-hero--phone', 780)} width={780} height={1688}
              alt="" unoptimized loading="eager" fetchPriority="low" draggable={false} />
            <Image className={s.pay} src="/identity/intro/folio-pay.webp" width={780} height={1110}
              alt="" unoptimized loading="eager" fetchPriority="low" draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
