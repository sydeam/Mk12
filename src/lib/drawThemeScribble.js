// Gaps between the brush strokes, sampled across the original 631 × 363 logo.
const width = 631;
const height = 363;
const boundaries = [
  [0, 0, 0, 0, 0, 0, 0],
  [17, 15, 17, 20, 19, 18, 18],
  [43, 44, 44, 45, 50, 51, 51],
  [86, 88, 85, 78, 74, 76, 76],
  [134, 129, 114, 101, 102, 106, 109],
  [165, 162, 154, 151, 154, 154, 153],
  [202, 202, 202, 202, 202, 202, 202],
  [260, 259, 251, 245, 241, 241, 239],
  [292, 292, 286, 274, 269, 270, 272],
  [322, 322, 319, 318, 313, 315, 317],
  [344, 344, 344, 345, 348, 350, 350],
  [363, 363, 363, 363, 363, 363, 363],
];

// First and last ink on each pass, in drawing order.
const passes = [
  [426, 27], [41, 388], [0, 555], [527, 55], [49, 631], [581, 79],
  [3, 555], [528, 55], [211, 590], [229, 557], [190, 420],
];

function createStroke(index) {
  const top = boundaries[index];
  const bottom = boundaries[index + 1];
  const y = Math.min(...top);
  const bandHeight = Math.max(...bottom) - y;
  const points = row => row.map((value, i) =>
    `${100 * i / (row.length - 1)}% ${100 * (value - y) / bandHeight}%`);

  const strip = document.createElement('div');
  strip.className = 'theme-signature-strip';
  strip.style.top = `${100 * y / height}%`;
  strip.style.height = `${100 * bandHeight / height}%`;

  const ink = document.createElement('div');
  ink.className = 'theme-signature-ink';
  ink.style.clipPath = `polygon(${points(top).concat(points(bottom).reverse()).join(',')})`;
  ink.style.backgroundSize = `100% ${100 * height / bandHeight}%`;
  ink.style.backgroundPosition = `0 ${100 * y / (height - bandHeight)}%`;
  strip.append(ink);
  return strip;
}

export function drawThemeScribble(applyTheme, onDone) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const overlay = document.createElement('div');
  overlay.className = 'theme-signature';
  overlay.setAttribute('aria-hidden', 'true');
  // Keep the original background under the ink until the new page is revealed.
  overlay.style.backgroundColor = getComputedStyle(document.body).backgroundColor;

  const mark = document.createElement('div');
  mark.className = 'theme-signature-mark';
  overlay.append(mark);

  let closed = false;
  let switched = false;
  function cancel() {
    if (closed) return;
    closed = true;
    motion.removeEventListener('change', onPreference);
    document.removeEventListener('visibilitychange', onVisibility);
    overlay.remove();
    onDone();
  }
  function switchOnce() {
    if (switched) return;
    switched = true;
    applyTheme();
  }
  function finish() {
    if (closed) return;
    switchOnce();
    cancel();
  }
  function onPreference() { if (motion.matches) finish(); }
  function onVisibility() { if (document.hidden) finish(); }

  motion.addEventListener('change', onPreference);
  document.addEventListener('visibilitychange', onVisibility);
  const logo = new Image();
  logo.src = import.meta.env.BASE_URL + 'mark-twelve-scribble.png';
  logo.decode().then(() => {
    if (closed) return;
    mark.style.setProperty('--signature-image', `url("${logo.src}")`);
    document.body.append(overlay);
    overlay.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110 });

    let delay = 0;
    passes.forEach(([from, to], index) => {
      const strip = createStroke(index);
      mark.append(strip);
      const edge = x => from < to
        ? `inset(0 ${100 * (1 - x / width)}% 0 0)`
        : `inset(0 0 0 ${100 * x / width}%)`;
      const duration = Math.abs(to - from) / 4.4;
      const isLast = index === passes.length - 1;
      const reveal = strip.animate([{ clipPath: edge(from) }, { clipPath: edge(to) }], {
        delay, duration, endDelay: isLast ? 80 : 0,
        easing: 'cubic-bezier(.32,.12,.66,.95)', fill: 'both',
      });
      delay += duration + 8;
      if (isLast) reveal.onfinish = () => {
        if (closed) return;
        switchOnce();
        const exit = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: 'ease-out', fill: 'forwards' });
        exit.onfinish = cancel;
      };
    });
  }).catch(finish);

  return cancel;
}
