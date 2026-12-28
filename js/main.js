const topBtn = document.querySelector('.back-to-top');
window.addEventListener('scroll', () => topBtn?.classList.toggle('visible', window.scrollY > 500));
topBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav-links');

function setMenu(open) {
  if (!burger || !nav) return;
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
}

burger?.addEventListener('click', (event) => {
  event.stopPropagation();
  setMenu(!nav?.classList.contains('open'));
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', (event) => {
  if (nav?.classList.contains('open') && !nav.contains(event.target) && !burger?.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1024) setMenu(false);
});

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const legacySuccess = document.getElementById('formSuccess');
  if (legacySuccess) legacySuccess.remove();

  // Le formulaire contact utilise l'action HTML native pour FormSubmit.
  // On ne bloque pas son soumission avec un appel fetch AJAX, car FormSubmit
  // exige une soumission HTTP standard et refuse ce mode de navigation lorsque
  // le site est servi directement en file://.
  contactForm.addEventListener('submit', () => {
    if (window.location.protocol === 'file:') {
      console.warn('Le formulaire de contact doit être servi sur un serveur HTTP(S) pour envoyer automatiquement un e-mail via FormSubmit.');
    }
  });
}

// Services : ouverture d'un volet de détail par carte (un seul ouvert à la fois)
const serviceToggles = document.querySelectorAll('.service-toggle');
if (serviceToggles.length) {
  document.documentElement.classList.add('js');

  const mobileQuery = window.matchMedia('(max-width:760px)');
  const panelsHost = document.querySelector('.service-panels');

  function openService(id, focusPanel) {
    serviceToggles.forEach((btn) => {
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const isTarget = btn.id === 'tab-' + id;
      btn.setAttribute('aria-expanded', String(isTarget));
      panel?.classList.toggle('open', isTarget);
      // Sur mobile, le volet s'affiche juste sous la carte cliquée
      if (isTarget && panel) {
        if (mobileQuery.matches) btn.after(panel);
        else panelsHost?.appendChild(panel);
      }
      if (isTarget && panel && focusPanel) {
        if (mobileQuery.matches) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        panel.focus({ preventScroll: true });
      }
    });
    if (id) history.replaceState(null, '', '#' + id);
    else history.replaceState(null, '', location.pathname);
  }

  serviceToggles.forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.id.replace('tab-', '');
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    if (isOpen && !mobileQuery.matches) return; // sur PC, un volet reste toujours affiché
    openService(btn.getAttribute('aria-expanded') === 'true' ? null : id, true);
  }));
  document.querySelectorAll('.service-panel-close').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.closest('.service-panel').id.replace('panel-', '');
    openService(null, false);
    document.getElementById('tab-' + id)?.focus();
  }));

  // Lien direct possible : services.html#securite
  // Lien direct possible : services.html#securite ; sinon, sur PC, le premier volet est ouvert
  const initial = location.hash.slice(1);
  if (document.getElementById('tab-' + initial)) openService(initial, false);
  else if (!mobileQuery.matches) {
    openService(serviceToggles[0].id.replace('tab-', ''), false);
    history.replaceState(null, '', location.pathname);
  }
}

// Accueil : apparition progressive des sections au défilement
const revealBlocks = document.querySelectorAll('.reveal');
if (revealBlocks.length && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealBlocks.forEach((block) => revealObserver.observe(block));
}


// Téléchargements KyolApps / Archipel : fenêtre d'avertissements et d'indications avant tout fichier .exe, .apk ou .zip de diag.kyol.nc
(function () {
  if (typeof HTMLDialogElement !== 'function') return; // sans <dialog> : téléchargement direct
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const GUIDES = {
    exe: { os: 'Windows ou Chrome peuvent', steps: [
      ['Téléchargement dans Chrome', 'Si Chrome indique que le fichier « n’est pas couramment téléchargé » ou « peut être dangereux », cliquez sur <em>Conserver</em> (ou sur les trois points ⋮ puis <em>Conserver</em>).'],
      ['Ouverture sous Windows', 'Si Windows affiche « Windows a protégé votre ordinateur », cliquez sur <em>Informations complémentaires</em>, puis sur <em>Exécuter quand même</em>.'],
      ['Ouverture', 'Faites un clic droit sur le fichier puis <em>Exécuter en tant qu’administrateur</em>, et saisissez la clé KYÖL qui vous a été remise.']] },
    apk: { os: 'Android peut', steps: [
      ['Téléchargement', 'Ouvrez le fichier une fois téléchargé. Si le navigateur indique que ce type de fichier peut être dangereux, choisissez <em>Télécharger quand même</em> ou <em>Conserver</em>.'],
      ['Autorisation d’installation', 'Si Android bloque l’installation, touchez <em>Paramètres</em>, activez <em>Autoriser cette source</em>, puis revenez en arrière et touchez <em>Installer</em>.'],
      ['Play Protect', 'Si un avertissement s’affiche : <em>Plus de détails</em>, puis <em>Installer quand même</em>.']] },
    zip: { os: 'macOS peut', steps: [
      ['Téléchargement', 'Double-cliquez sur le fichier .zip dans le dossier Téléchargements pour l’extraire.'],
      ['Première ouverture', 'Si macOS refuse d’ouvrir le fichier : <em>Réglages Système</em> → <em>Confidentialité et sécurité</em> → <em>Ouvrir quand même</em>.'],
      ['Lancement', 'Suivez les indications à l’écran.']] }
  };
  let dialog;
  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'dl-modal';
    dialog.setAttribute('aria-labelledby', 'dlTitle');
    document.body.appendChild(dialog);
    dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });
    dialog.addEventListener('close', () => document.body.classList.remove('dl-modal-open'));
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
    if (!link || link.closest('.dl-modal')) return;
    const url = new URL(link.href, location.href);
    const type = url.hostname === 'diag.kyol.nc' && (url.pathname.match(/\.(exe|apk|zip)$/i) || [])[1];
    if (!type) return;
    e.preventDefault();
    if (!dialog) build();
    const name = decodeURIComponent(url.pathname.split('/').pop()).replace(/\.\w+$/, '').replace('ArchipelSuite', 'Archipel Suite');
    const guide = GUIDES[type.toLowerCase()];
    const blocked = mobile && type.toLowerCase() !== 'apk';
    dialog.innerHTML = '<div class="dl-card"><button type="button" class="dl-close" aria-label="Fermer la fenêtre" data-close>×</button>' +
      '<span class="dl-badge" aria-hidden="true">' + (blocked ? '💻' : '🛡️') + '</span>' +
      (blocked
        ? '<h2 id="dlTitle">Application réservée à l’ordinateur</h2><p class="dl-intro">' + name + ' se télécharge depuis un ordinateur, pas depuis un téléphone ou une tablette.</p>' +
          '<div class="dl-actions"><button type="button" class="dl-go" data-close>J’ai compris</button></div>'
        : '<h2 id="dlTitle">Avant de télécharger ' + name + '</h2><p class="dl-intro">Rien d’inquiétant : voici les messages que ' + guide.os + ' afficher, et comment y répondre en toute sérénité.</p>' +
          '<ol class="dl-steps">' + guide.steps.map((s, i) => '<li><span class="dl-num" aria-hidden="true">' + (i + 1) + '</span><div><strong>' + s[0] + '</strong><p>' + s[1] + '</p></div></li>').join('') + '</ol>' +
          '<p class="dl-note">Ces avertissements sont habituels pour un petit outil professionnel peu téléchargé. Un doute ? Appelez le <a href="tel:+687853408">85.34.08</a>, vous serez guidé pas à pas.</p>' +
          '<div class="dl-actions"><a class="dl-go" href="' + url.href + '" rel="noopener">J’ai compris, télécharger</a><button type="button" class="dl-cancel" data-close>Pas maintenant</button></div>') +
      '</div>';
    dialog.querySelector('a.dl-go')?.addEventListener('click', () => setTimeout(() => dialog.close(), 150));
    document.body.classList.add('dl-modal-open');
    dialog.showModal();
    dialog.querySelector('.dl-card').scrollTop = 0;
  });
})();
