// validation.js — checks entries before they are saved (Error Prevention)

// Check the amount the user typed
export function validateAmount(amount) {
  const text = String(amount ?? '').trim();
  if (text === '') return { ok: false, message: 'Enter an amount above RM 0.00' };

  const number = Number(text);
  if (isNaN(number) || number <= 0) return { ok: false, message: 'Enter an amount above RM 0.00' };
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return { ok: false, message: 'Use up to 2 decimal places' };
  if (number > 100000) return { ok: false, message: 'Amount is too large' };

  return { ok: true, message: '' };
}

// Check a whole entry before saving
// entry = { type: 'income' | 'expense', amount, category, kind?: 'work' | 'personal' }
export function validateEntry(entry) {
  const errors = {};
  const missing = [];

  const amountCheck = validateAmount(entry.amount);
  if (!amountCheck.ok) {
    errors.amount = amountCheck.message;
    missing.push('an amount');
  }

  if (entry.type === 'expense' && entry.kind !== 'work' && entry.kind !== 'personal') {
    errors.kind = 'Choose Work or Personal';
    missing.push('Work or Personal');
  }

  if (!entry.category) {
    errors.category = 'Choose a category';
    missing.push('a category');
  }

  const isValid = Object.keys(errors).length === 0;
  let list = missing.join(', ');
  if (missing.length > 1) list = missing.slice(0, -1).join(', ') + ' and ' + missing[missing.length - 1];
  const message = isValid ? '' : 'Please add ' + list + ' before saving.';

  return { isValid, errors, message };
}

// PIN must be exactly 6 numbers
export function validatePin(pin) {
  return /^\d{6}$/.test(String(pin));
}

// Malaysian phone number without +60: 9 or 10 digits
export function validatePhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 10;
}
