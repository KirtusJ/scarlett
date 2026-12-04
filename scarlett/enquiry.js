'use strict';

const form = document.querySelector('[data-enquiry]');
const result = document.getElementById('prepared');
const draft = document.getElementById('draft-text');
const openMail = document.getElementById('open-email');
const notice = document.getElementById('draft-instructions');
const copy = document.getElementById('copy-message');
const destination = 'kirtusjustus@gmail.com';
const subject = form.dataset.enquiry === 'manuscript' ? 'Scarlett manuscript enquiry' : 'Scarlett quotation enquiry';
const address = 'mailto:' + destination + '?subject=' + encodeURIComponent(subject);
const fields = Array.from(form.querySelectorAll('[data-label]'));

function clearDraft() {
  result.hidden = true;
  draft.value = '';
  openMail.removeAttribute('href');
  document.getElementById('copy-status').textContent = '';
}

form.addEventListener('input', event => {
  event.target.setCustomValidity('');
  clearDraft();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  clearDraft();
  for (const field of fields) {
    if (!field.value.trim() || field.maxLength > 0 && field.value.length > field.maxLength) {
      field.setCustomValidity('Enter a value within the stated length.');
      field.reportValidity();
      return;
    }
  }
  if (!form.reportValidity()) return;

  const paragraphs = fields.map(field => {
    const value = field.value.trim().replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '');
    return field.dataset.label + '\n' + value;
  });
  draft.value = paragraphs.join('\n\n');
  const body = new URLSearchParams({body: draft.value.replace(/\n/g, '\r\n')}).get('body');
  const full = address + '&body=' + encodeURIComponent(body);
  const fits = full.length <= 1800;
  openMail.href = fits ? full : address;
  notice.textContent = fits
    ? 'Open the draft in your email app. Check the recipient and message, then send when ready.'
    : 'Copy the message below, open your email app and paste it into the addressed draft before sending. This message exceeds the length used for a prefilled email link.';
  result.hidden = false;
  notice.focus();
});

copy.addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try {
    await navigator.clipboard.writeText(draft.value);
    status.textContent = 'Message copied.';
  } catch {
    draft.focus();
    draft.select();
    status.textContent = 'Message selected. Use your device’s Copy command.';
  }
});

form.hidden = false;
