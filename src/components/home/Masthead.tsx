import Image from 'next/image';
import { Introduction } from './Introduction';
import s from './Home.module.css';

function Plates() {
  return (
    <div className={s.prints}>
      <div className={s.fan}>
        {['joint', 'hand', 'spine', 'shoulder'].map(name => (
          <div className={s.sheet} key={name}>
            <Image src={`/identity/intro/${name}.webp`} alt="" width={600} height={600}
              unoptimized loading="eager" draggable={false}
              fetchPriority={name === 'shoulder' ? 'high' : 'auto'}
              decoding={name === 'shoulder' ? 'sync' : 'async'} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Masthead() {
  return <Introduction plates={<Plates />} />;
}
