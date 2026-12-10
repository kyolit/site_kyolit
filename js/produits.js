// Fiches produit : onglets de version (PC / Android) ; sans JavaScript, toutes les fiches restent visibles
(function () {
  const zone = document.querySelector('.product-fiche');
  const tabs = zone ? zone.querySelectorAll('.fiche-tabs button') : [];
  if (!zone || !tabs.length) return;
  zone.classList.add('js-tabs');
  function show(key) {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.fiche === key)));
    zone.querySelectorAll('.fiche').forEach((f) => f.classList.toggle('is-active', f.dataset.fiche === key));
  }
  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.fiche)));
  const hash = location.hash.slice(1);
  if (hash && [...tabs].some((t) => t.dataset.fiche === hash)) show(hash);
})();