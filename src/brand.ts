export const appName = 'ThoughtKeep';
export const logo = '/brand/thoughtkeep-v1.svg';
const logoPng = '/brand/thoughtkeep-v1.png';

export function showPngFallback(image: HTMLImageElement) {
  if (image.getAttribute('src') !== logoPng) image.src = logoPng;
}
