import type { ReactNode } from 'react';
import { CallInvitation } from './CallInvitation';

type Props = {
  title?: ReactNode;
  line: ReactNode;
  track: string;
  site?: string;
};

export function CloseBand({ title, line, track, site }: Props) {
  return <CallInvitation id="close-title" title={title} text={line} track={`${track}-book`} site={site} />;
}
