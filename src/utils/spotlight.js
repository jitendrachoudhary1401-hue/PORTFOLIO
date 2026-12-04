export function handleSpotlightMove(e) {
  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  card.style.setProperty('--mx', `${x}px`);
  card.style.setProperty('--my', `${y}px`);

  if (
    typeof window !== 'undefined' &&
    window.innerWidth >= 768 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    card.dataset.tilt !== 'off'
  ) {
    const rx = ((y - rect.height / 2) / (rect.height / 2)) * -3.5;
    const ry = ((x - rect.width / 2) / (rect.width / 2)) * 3.5;
    card.style.transform = `perspective(950px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
  }
}

export function handleSpotlightLeave(e) {
  e.currentTarget.style.transform = '';
}
