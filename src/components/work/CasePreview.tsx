'use client';

import { createContext, useContext } from 'react';
import type { CaseStudy } from '@/content/cases';
import { BrowserFrame, PhoneFrame } from '@/components/media/Frames';
import { Picture } from '@/components/media/Picture';
import styles from './CaseCard.module.css';

const DESKTOP_SIZES = '(min-width: 1696px) 675px, (min-width: 880px) calc(46vw - 64px), calc(92vw - 66px)';
const PHONE_SIZES = '(min-width: 1200px) 125px, (min-width: 880px) 9vw, 17vw';

export const ServiceContext = createContext<string | null>(null);

type Screens = CaseStudy['plate'];
type Props = {
  cover: Screens;
  examples: { id: string; screens: Screens | null }[];
  domain?: string;
  priority: boolean;
};

export function CasePreview({ cover, examples, domain, priority }: Props) {
  const area = useContext(ServiceContext);
  const pair = examples.find(({ id }) => area === id)?.screens ?? cover;

  return (
    <>
      <BrowserFrame domain={domain} className={styles.browser}>
        <Picture media={pair.desktop} sizes={DESKTOP_SIZES} priority={priority} />
      </BrowserFrame>
      <PhoneFrame className={styles.phone}>
        <Picture media={pair.phone} sizes={PHONE_SIZES} />
      </PhoneFrame>
    </>
  );
}
