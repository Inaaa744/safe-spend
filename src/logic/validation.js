// validation.js — checks entries before they are saved (Error Prevention)
// Returns codes, not text: each screen shows the message in its own language.

// Check the amount the user typed.
// code: 'amountMissing' | 'decimals' | 'tooLarge' (or '' when ok)
export function validateAmount(amount) {
  const text = String(amount ?? '').trim();
  if (text === '') return { ok: false, code: 'amountMissing' };

  const number = Number(text);
  if (isNaN(number) || number <= 0) return { ok: false, code: 'amountMissing' };
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return { ok: false, code: 'decimals' };
  if (number > 100000) return { ok: false, code: 'tooLarge' };

  return { ok: true, code: '' };
}

// Check a whole entry before saving
// entry = { type: 'income' | 'expense', amount, category, kind?: 'work' | 'personal', note? }
// errors: { amount?: code from validateAmount, kind?: 'kindMissing', category?: 'categoryMissing',
//           note?: 'noteMissing' }
// missing: what still has to be filled in, in screen order: 'amount' | 'kind' | 'category'
// (a missing note has its own message, so it is not in this list)
export function validateEntry(entry) {
  const errors = {};
  const missing = [];

  const amountCheck = validateAmount(entry.amount);
  if (!amountCheck.ok) {
    errors.amount = amountCheck.code;
    missing.push('amount');
  }

  if (entry.type === 'expense' && entry.kind !== 'work' && entry.kind !== 'personal') {
    errors.kind = 'kindMissing';
    missing.push('kind');
  }

  if (!entry.category) {
    errors.category = 'categoryMissing';
    missing.push('category');
  }

  // "Other" needs the user to type what it was for
  if (entry.category === 'other' && String(entry.note ?? '').trim() === '') {
    errors.note = 'noteMissing';
  }

  const isValid = Object.keys(errors).length === 0;
  return { isValid, errors, missing };
}

// Monthly must-pay bills (Sign Up and Profile): 0 is allowed (no bills);
// otherwise a money amount with up to 2 decimals, at most RM 100,000
export function validateBills(text) {
  const value = String(text ?? '').trim();
  return /^\d+(\.\d{1,2})?$/.test(value) && Number(value) <= 100000;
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
