// Progressive enhancement: content remains visible without IntersectionObserver.
export function installAnimations() {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const nodes = Array.from(document.querySelectorAll<HTMLElement>('main section > div > *, main article, main details, main > div:nth-child(2) .grid > div, footer .grid > div'));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  nodes.forEach((node, i) => {
    // Never hide content already in view on initial render.
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    node.style.setProperty('--reveal-delay', `${(i % 3) * 65}ms`);
    node.classList.add('reveal');
    observer.observe(node);
  });
  return () => { observer.disconnect(); nodes.forEach(node => { node.classList.remove('reveal', 'is-visible'); node.style.removeProperty('--reveal-delay'); }); };
}
