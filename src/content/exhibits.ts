import type { Loop, Still } from '@/lib/media';
import reels from './home-reels.json';

/** A short demonstration that rests on its last shot. */
export function film(name: keyof typeof reels, label: string, device: Loop['device'] = 'desktop'): Loop {
  const path = '/identity/reels/' + name;
  return { ...reels[name], src: path + '.mp4', poster: path + '.webp', label, device, once: true };
}

const travel = {
  postcard: 'David and Daria’s journal opens with a postcard from a colourful harbour.',
  peru: 'The Peru spread, from Machu Picchu and the desert to the beach.',
  portugal: 'Their Portugal photographs, from the Atlantic cliffs to a palace garden.',
  club: 'The couple introduce the travel club and explain how membership works.',
};

export function journal(...[name, device]: [keyof typeof travel] | ['peru', 'phone']): Still {
  if (device === 'phone') {
    return {
      src: '/identity/journal/peru--phone', device, w: 585, h: 1266, widths: [390, 585],
      alt: 'The Peru photographs arranged in pairs on a phone.',
    };
  }
  return {
    src: '/identity/journal/' + name + '--desktop',
    device: 'desktop', w: 2160, h: 1350, widths: [640, 1280, 2160],
    alt: travel[name],
  };
}
