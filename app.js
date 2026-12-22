(function () {
  const C = window.MIVTZA, $ = id => document.getElementById(id);
  const form = $('form'), send = $('send');

  if (/^https:\/\/(chat\.whatsapp\.com|whatsapp\.com)\//.test(C.whatsappGroup)) {
    $('group').href = C.whatsappGroup; $('group').hidden = false; $('links').hidden = false;
  }
  if (/^\d{10,15}$/.test(C.contactPhone)) {
    const n = C.contactPhone.replace(/^972/, '0');
    $('wa').href = 'https://wa.me/' + C.contactPhone;
    $('call').href = 'https://wa.me/' + C.contactPhone; $('call').textContent = n.slice(0, 3) + '-' + n.slice(3, 6) + '-' + n.slice(6);
    $('contact').hidden = false; $('links').hidden = false;
  }

  // 0501234567 או +972501234567 ← 050-1234567
  function phone(v) {
    const d = v.replace(/\D/g, '').replace(/^(00)?972/, '0').replace(/^00/, '0');
    return /^05\d{8}$/.test(d) ? d.slice(0, 3) + '-' + d.slice(3) : '';
  }
  const name = v => v.trim().replace(/\s+/g, ' ');
  const checks = {
    first: v => /\p{L}{2}/u.test(v) ? '' : 'צריך לכתוב שם פרטי',
    mother: v => /\p{L}{2}/u.test(v) ? '' : 'צריך לכתוב את שם האמא',
    phone: v => phone(v) ? '' : 'צריך לכתוב מספר נייד תקין, למשל 050-1234567',
    decision: v => /\p{L}{2}/u.test(v) ? '' : 'צריך לכתוב את ההחלטה הטובה'
  };
  function check(id) {
    const msg = checks[id]($(id).value);
    $(id + '-err').textContent = msg;
    $(id).setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  }
  Object.keys(checks).forEach(id => $(id).addEventListener('input', () => {
    if ($(id).getAttribute('aria-invalid') === 'true') check(id);
  }));

  $('again').addEventListener('click', () => {
    form.reset(); $('done').hidden = true; form.hidden = false; $('first').focus();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    $('form-err').textContent = '';
    const bad = Object.keys(checks).filter(id => !check(id));
    if (bad.length) { $(bad[0]).focus(); return; }
    if (!C.formAction) { $('form-err').textContent = 'ההרשמה עוד לא נפתחה.'; return; }

    const body = new URLSearchParams();
    body.set(C.fields.first, name($('first').value));
    body.set(C.fields.mother, name($('mother').value));
    body.set(C.fields.phone, phone($('phone').value));
    body.set(C.fields.decision, name($('decision').value));
    body.set(C.fields.anon, $('anon').checked ? 'כן' : 'לא');

    send.disabled = true; send.textContent = 'שולח...';
    // אם אין תשובה תוך 12 שניות עוצרים ומציגים הודעה, כדי שהטופס לא ייתקע על "שולח"
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 12000);
    try {
      // גוגל לא מחזיר תשובה קריאה לאתר חיצוני, ולכן no-cors. תקלת רשת עדיין נתפסת כאן.
      await fetch(C.formAction, { method: 'POST', mode: 'no-cors', credentials: 'omit', body, signal: stop.signal });
      form.hidden = true; $('done').hidden = false; $('done').focus({ preventScroll: true });
      $('done').scrollIntoView({ block: 'center' });
    } catch {
      $('form-err').textContent = 'השליחה לא הצליחה. צריך לבדוק את החיבור לאינטרנט ולנסות שוב.';
    } finally {
      clearTimeout(timer);
      send.disabled = false; send.textContent = 'שליחת ההרשמה';
    }
  });
})();
