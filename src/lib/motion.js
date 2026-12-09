// Small finishing touches for buttons, added once in the root layout.
// 1. The label of every .btn sits in a span, so on hover it can roll up and a copy rolls in from below.
//    The copy is a text shadow, so labels that change ("Sending") stay correct without extra markup.
// 2. Pressing a button leaves a thin ring where the finger or cursor went down, like an ink stamp.
export function buttonTouches(root = document.body) {
  const wrap = el => {
    if (el.dataset.roll || el.querySelector(':scope > .btn-label')) return;
    el.dataset.roll = '1';
    const label = document.createElement('span');
    label.className = 'btn-label';
    while (el.firstChild) label.appendChild(el.firstChild);
    el.appendChild(label);
  };
  const scan = node => {
    if (node.nodeType !== 1) return;
    if (node.classList.contains('btn')) wrap(node);
    node.querySelectorAll('.btn').forEach(wrap);
  };
  scan(root);
  const observer = new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(scan)));
  observer.observe(root, { childList: true, subtree: true });

  const press = e => {
    const btn = e.target.closest?.('.btn');
    if (!btn || btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const box = btn.getBoundingClientRect();
    const ring = document.createElement('span');
    ring.className = 'btn-ring';
    ring.style.left = `${e.clientX - box.left}px`;
    ring.style.top = `${e.clientY - box.top}px`;
    ring.style.setProperty('--size', `${Math.min(Math.max(box.width, box.height) * 1.2, box.height * 3.2)}px`);
    btn.appendChild(ring);
    ring.addEventListener('animationend', () => ring.remove(), { once: true });
  };
  root.addEventListener('pointerdown', press);
  return () => { observer.disconnect(); root.removeEventListener('pointerdown', press); };
}
