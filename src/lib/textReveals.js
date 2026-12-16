import { gsap, SplitText } from './gsap';

export function observeTextReveals(scope) {
  if (!('IntersectionObserver' in window)) return;

  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    const animating = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);

        const split = SplitText.create(target, {
          type: 'lines',
          tag: 'span',
          mask: 'lines',
          linesClass: 'text-reveal-line',
          aria: 'none',
          autoSplit: true,
          onSplit(instance) {
            return gsap.from(instance.lines, {
              yPercent: 105,
              opacity: 0,
              duration: .68,
              stagger: .055,
              ease: 'power3.out',
              onComplete() {
                instance.revert();
                animating.delete(instance);
              },
            });
          },
        });
        animating.add(split);
      }
    }, { rootMargin: '0px 0px 12px 0px' });

    const elements = scope.querySelectorAll('main :is(h1, h2, h3, p), footer [data-text-reveal]');
    for (const element of elements) {
      if (element.closest('#home') || element.querySelector('a, button')) continue;
      observer.observe(element);
    }

    return () => {
      observer.disconnect();
      for (const split of animating) split.revert();
    };
  });
  return () => media.revert();
}
