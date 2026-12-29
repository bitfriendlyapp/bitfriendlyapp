// Connect page: Continue stays disabled until "I understand" is checked.
(() => {
  const box = document.getElementById('understand');
  const btn = document.getElementById('continueBtn');
  if (!box || !btn) return;
  box.addEventListener('change', () => { btn.disabled = !box.checked; });
})();
