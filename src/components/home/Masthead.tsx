import Image from 'next/image';
import { Introduction } from './Introduction';

function FirstSpread() {
  return (
    <>
      {['menu', 'art'].map(side => (
        <Image key={side} src={`/identity/intro/atlas/${side}-back.webp`} alt="" width={720} height={840}
          unoptimized loading="eager" draggable={false} fetchPriority="high" />
      ))}
    </>
  );
}

export function Masthead() {
  return <Introduction index={<FirstSpread />} />;
}
