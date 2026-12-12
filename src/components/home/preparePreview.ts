// Only the project chosen by the visitor is prepared. Keep the current one
// visible until every image is decoded, including posters for moving screens.
export function preparePreview(frame: HTMLElement, onReady: () => void, onFailure: () => void) {
  const images = Array.from(frame.querySelectorAll('img'));
  for (const image of images) image.loading = 'eager';

  let active = true;
  const settle = (callback: () => void) => {
    if (!active) return;
    active = false;
    window.clearTimeout(timer);
    callback();
  };
  const timer = window.setTimeout(() => settle(onFailure), 10000);
  void Promise.all(images.map((image) => image.decode())).then(
    () => settle(onReady),
    () => settle(onFailure),
  );
  return () => { active = false; window.clearTimeout(timer); };
}
