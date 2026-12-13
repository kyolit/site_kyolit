const testForm = document.getElementById('testForm');
if (testForm) {
  const suite = testForm.querySelector('[data-suite]');
  const apps = [...testForm.querySelectorAll('[data-app]')];
  const groups = [...testForm.querySelectorAll('[data-required-group]')];

  // Les champs société sont masqués et non envoyés pour un particulier
  const syncProfile = () => {
    const isPerson = testForm.querySelector('[name="Profil"][value="Particulier"]').checked;
    testForm.querySelectorAll('[data-company]').forEach((block) => {
      block.hidden = isPerson;
      block.querySelectorAll('input, select').forEach((field) => { field.disabled = isPerson; });
    });
  };

  const checkGroups = () => groups.forEach((group) => {
    const boxes = [...group.querySelectorAll('input')];
    boxes[0].setCustomValidity(boxes.some((box) => box.checked) ? '' : 'Veuillez cocher au moins un choix.');
  });

  testForm.addEventListener('change', (event) => {
    if (event.target === suite) apps.forEach((app) => { app.checked = suite.checked; });
    else if (apps.includes(event.target)) suite.checked = apps.every((app) => app.checked);
    syncProfile();
    checkGroups();
  });

  // /test?app=kyolswitch coche l'application demandée
  const wanted = new URLSearchParams(location.search).get('app');
  apps.forEach((app) => { if (app.dataset.app === wanted) app.checked = true; });
  syncProfile();
  checkGroups();
}
