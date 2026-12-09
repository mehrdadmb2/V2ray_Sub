(() => {
  'use strict';
  const year = document.querySelector('[data-current-year]');
  if (year) year.textContent = String(new Date().getFullYear());
  const retry = document.querySelector('[data-error-retry]');
  retry?.addEventListener('click', event => {
    event.preventDefault();
    window.location.reload();
  });
})();
