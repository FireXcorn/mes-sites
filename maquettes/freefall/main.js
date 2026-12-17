// Boutons « Copier »
document.querySelectorAll('.copy').forEach(b => b.onclick = async () => {
  try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent); b.textContent = 'Copié'; }
  catch { b.textContent = 'Échec'; }
  setTimeout(() => { b.textContent = 'Copier'; }, 1800);
});

// Sélecteur de système (page Installer) : onglets ARIA, flèches gauche/droite
const tabs = [...document.querySelectorAll('.switch [role=tab]')];
const pick = (t, focus) => {
  tabs.forEach(b => { const on = b === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
  if (focus) t.focus();
};
tabs.forEach((t, i) => {
  t.onclick = () => pick(t);
  t.onkeydown = e => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); } };
});
