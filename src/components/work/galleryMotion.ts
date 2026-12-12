import { prefersReducedMotion } from '@/lib/useReducedMotion';
import s from './GalleryViewer.module.css';

export type GalleryMotion = {
  cancel: () => void;
  reverseOpening?: (done: () => void) => boolean;
};

// One uniform scale preserves the capture's aspect ratio. Phone frames
// crop at the top centre, so trim the excess instead of stretching it.
function frame(base: DOMRect, box: DOMRect, clip = box) {
  const scale = Math.max(box.width / base.width, box.height / base.height);
  const left = box.left - (base.width * scale - box.width) / 2;
  const cut = [clip.top - box.top, left + base.width * scale - clip.right,
    box.top + base.height * scale - clip.bottom, clip.left - left];
  return {
    transform: `translate(${left - base.left}px, ${box.top - base.top}px) scale(${scale})`,
    clipPath: `inset(${cut.map(value => Math.max(0, value / scale) + 'px').join(' ')})`,
  };
}

// The portfolio magnifier lives in the caption, outside the linked photo.
export function captureImage(source: HTMLAnchorElement | null) {
  return source?.hasAttribute('data-screen-zoom')
    ? source.closest('[data-case-card]')?.querySelector<HTMLImageElement>('[data-browser-frame] img')
    : source?.querySelector('img');
}

// Move the actual image button in the top layer. Its poster and decoded
// capture share the same geometry, including while the full image loads.
export function moveCapture(dialog: HTMLDialogElement, viewport: HTMLElement, source: HTMLAnchorElement | null, onClose?: () => void) {
  if (prefersReducedMotion() || !dialog.animate) {
    onClose?.();
    return;
  }
  const photo = captureImage(source)?.getBoundingClientRect();
  const hideSource = source && !source.hasAttribute('data-screen-zoom');
  const match = photo && photo.width && photo.height && photo.right > 0 && photo.left < innerWidth && photo.bottom > 0 && photo.top < innerHeight;
  const timing = {
    duration: match ? (onClose ? 320 : 450) : 180,
    direction: onClose ? 'reverse' : 'normal',
    easing: onClose ? 'cubic-bezier(.65,0,.65,1)' : 'cubic-bezier(.19,.8,.22,1)',
    fill: 'both',
  } as const;
  const animations: Animation[] = [];
  if (match && source) {
    const button = viewport.querySelector('button')!;
    const shown = button.getBoundingClientRect();
    const bounds = viewport.getBoundingClientRect();
    // Releasing the viewport clip can reset native scroll offsets. Measure
    // both positions to keep the exact visible crop when closing at full size.
    viewport.dataset.flight = '';
    const base = button.getBoundingClientRect();
    if (hideSource) source.style.visibility = 'hidden';
    animations.push(
      button.animate([frame(base, photo), frame(base, shown, bounds)], timing),
      dialog.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(dialog).backgroundColor }], timing),
      viewport.animate([{ backgroundColor: 'transparent' }, { backgroundColor: getComputedStyle(viewport).backgroundColor }], timing),
    );
    for (const bar of dialog.querySelectorAll(`.${s.toolbar}, .${s.bottom}`)) {
      animations.push(bar.animate([{ opacity: 0 }, { opacity: 1 }], timing));
    }
  } else {
    // A text link or a different gallery image has no matching source.
    animations.push(dialog.animate([{ opacity: 0 }, { opacity: 1 }], timing));
  }
  const clear = () => {
    animations[0].onfinish = null;
    for (const animation of animations) animation.cancel();
    delete viewport.dataset.flight;
    if (match && hideSource) source.style.removeProperty('visibility');
  };
  animations[0].onfinish = onClose ?? clear;
  return {
    cancel: clear,
    reverseOpening(done: () => void) {
      if (onClose || animations[0].playState !== 'running') return false;
      // Escape before the first frame should simply close the dialog.
      if (!animations[0].currentTime) done();
      else {
        animations[0].onfinish = done;
        for (const animation of animations) animation.reverse();
      }
      return true;
    },
  };
}
