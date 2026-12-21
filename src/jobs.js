// jobs.js — the work choices shown in Sign Up and Profile ("My work")
// The job is saved as a fixed key (e.g. 'delivery_rider') and shown in the
// language on screen. Older accounts saved the label itself (in EN or BM);
// jobKey() turns those into keys too.
// With "Other", the user types their work: it is saved in settings as
// jobNote (job stays 'other') and jobLabel() shows it instead of "Other".

// In screen order
export const JOB_KEYS = ['delivery_rider', 'ehailing_driver', 'food_seller', 'freelancer', 'other'];

const LABELS = {
  delivery_rider: { EN: 'Delivery rider', BM: 'Rider penghantaran' },
  ehailing_driver: { EN: 'E-hailing driver', BM: 'Pemandu e-hailing' },
  food_seller: { EN: 'Food seller', BM: 'Penjual makanan' },
  freelancer: { EN: 'Freelancer', BM: 'Pekerja bebas' },
  other: { EN: 'Other', BM: 'Lain-lain' },
};

// Old saved label (either language) -> key. The BM list used to say
// "Freelancer" too, which the EN label already covers.
const FROM_LABEL = {};
Object.entries(LABELS).forEach(([key, label]) => {
  FROM_LABEL[label.EN] = key;
  FROM_LABEL[label.BM] = key;
});

// The key for a saved job, or '' if it is empty or not one of the choices
export function jobKey(savedJob) {
  if (!savedJob) return '';
  if (LABELS[savedJob]) return savedJob;
  return FROM_LABEL[savedJob] || '';
}

// The job's label in the language on screen
export function jobName(key, language) {
  return LABELS[key][language];
}

// The saved job in the language on screen (or as saved, if it is not in the list).
// jobNote: what the user typed for "Other", shown instead of "Other".
export function jobLabel(savedJob, language, jobNote) {
  const key = jobKey(savedJob);
  if (key === 'other' && jobNote) return jobNote;
  return key ? jobName(key, language) : savedJob || '';
}
