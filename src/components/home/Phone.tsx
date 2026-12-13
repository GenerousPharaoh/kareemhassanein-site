import type { ReactNode } from 'react';
import s from './Phone.module.css';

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

type PhoneProps = {
  className: string;
  screenClassName?: string;
  children: ReactNode;
};

// The parent supplies a 100:207 container and the perspective for the shot.
export function Phone({ className, screenClassName = '', children }: PhoneProps) {
  return (
    <div className={`${s.phone} ${className}`}>
      <div className={s.caseBack} />
      {corners}
      <div className={s.left}><i /><i /><i /></div>
      <div className={s.right}><i /></div>
      <div className={s.top} />
      <div className={s.bottom} />
      <div className={s.glass} data-glass="">
        <div className={`${s.screen} ${screenClassName}`}>{children}</div>
      </div>
    </div>
  );
}
