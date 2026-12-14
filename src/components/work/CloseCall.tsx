import type { ReactNode } from 'react';
import { CallInvitation } from '@/components/pages/CallInvitation';

type Props = {
  title: string;
  body: ReactNode;
  track: string;
};

export function CloseCall({ title, body, track }: Props) {
  return <CallInvitation id={`${track}-close`} title={title} text={body} track={`${track}-book`} />;
}
