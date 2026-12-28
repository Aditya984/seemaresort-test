(() => {
  // Prices written in the HTML stay as the fallback if this fails.
  const url = new URL('data/rates.json', document.currentScript.src);
  fetch(url, { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((rates) => {
      document.querySelectorAll('[data-rate]').forEach((el) => {
        const [id, key] = el.dataset.rate.split(':');
        const value = rates[id]?.[key];
        if (Number.isInteger(value)) el.textContent = '₹' + value.toLocaleString('en-IN');
      });
    })
    .catch((err) => console.warn('Rates not loaded:', err));
})();
