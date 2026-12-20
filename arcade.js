(() => {
  const page = location.pathname.split('/').pop().replace('.html', '') || 'index';
  // each visitor's own score: +100 per page opened, kept in their browser
  let score = 100;
  try { score += Number(localStorage.getItem('score')) || 0; localStorage.setItem('score', score); } catch (e) {}
  const hud = document.querySelector('.hud .score');
  if (hud) hud.textContent = String(score).padStart(6, '0');

  const level = { education: 1, tecskills: 2, works: 3, contact: 4, reviews: 5 }[page];
  const title = document.querySelector('h1');
  if (level && title) {
    const tag = document.createElement('div');
    tag.textContent = 'LEVEL 0' + level + ' · SCORE ' + String(score).padStart(6, '0');
    tag.style.cssText = "font:.55rem/1.8 'Press Start 2P',monospace;color:#00D4FF;text-align:center;margin-bottom:16px";
    title.before(tag);
  }
})();
