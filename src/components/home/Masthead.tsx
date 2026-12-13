import Image from 'next/image';
import { Introduction } from './Introduction';

export function Masthead() {
  return (
    <Introduction detail={
      <Image src="/identity/intro/canal.webp" width={1448} height={1086} unoptimized alt=""
        draggable={false} loading="eager" fetchPriority="high" />
    } />
  );
}
