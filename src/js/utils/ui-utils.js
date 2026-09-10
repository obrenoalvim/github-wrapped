export function showLoading(show, text) {
  const loading = document.getElementById('loading');
  const generateBtn = document.getElementById('generateBtn');
  if (text) document.getElementById('loadingText').textContent = text;

  loading.classList.toggle('show', show);
  loading.setAttribute('aria-hidden', show ? 'false' : 'true');
  if (generateBtn) {
    generateBtn.disabled = show;
    generateBtn.setAttribute('aria-busy', show ? 'true' : 'false');
  }
}

export function showError(message) {
  const el = document.getElementById('errorMessage');
  el.textContent = message;
  el.classList.add('show');
}

export function hideError() {
  const el = document.getElementById('errorMessage');
  el.classList.remove('show');
  el.textContent = '';
}

export function renderFacts(facts) {
  const panel = document.getElementById('factsPanel');
  panel.innerHTML = facts
    .map(
      ([label, value]) =>
        `<div class="facts__item"><dt>${label}</dt><dd>${value}</dd></div>`
    )
    .join('');
}

export function downloadPoster(username) {
  const canvas = document.getElementById('canvas');
  const link = document.createElement('a');
  link.download = `github-wrapped-${username}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
