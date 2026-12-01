// Counts open overlays (mobile menu, WeChat dialog) so closing one
// does not unlock scrolling while another is still open.
let locks = 0;

export function lockScroll() {
  if (locks++ === 0) document.documentElement.style.overflow = 'hidden';
}

export function unlockScroll() {
  if (locks > 0 && --locks === 0) document.documentElement.style.overflow = '';
}
