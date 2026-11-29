/* Images fade in softly as they load. Nothing else moves on scroll. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.pic img, .card .im img, .hero-img img, figure img').forEach(img => {
    if (img.complete && img.naturalWidth) return;
    img.style.opacity = '0'; img.style.transition = 'opacity .5s ease';
    const show = () => { img.style.opacity = '1'; };
    img.addEventListener('load', show, {once: true}); img.addEventListener('error', show, {once: true});
  });
})();
