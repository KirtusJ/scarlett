const form = document.getElementById('record-finder');
const field = document.getElementById('record-code');
const result = document.getElementById('lookup-result');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const code = field.value.trim().toUpperCase();
  const valid = /^(SC-BR|ACR-OV)-0[1-9]$/.test(code);
  result.replaceChildren();
  if (!valid) {
    result.textContent = 'No matching issue. Enter the complete identifier from the printed page or use the edition list below.';
    field.setAttribute('aria-invalid', 'true');
    return;
  }
  field.removeAttribute('aria-invalid');
  const target = document.createElement('a');
  target.href = '/scarlett/records/' + code.toLowerCase() + '/';
  target.textContent = code + ' · Open issue and correction record';
  result.append(target);
});
