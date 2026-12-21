// jobs.js — the work choices shown in Sign Up and Profile ("My work")
// The same position in each list is the same job in the other language.

export const JOBS = {
  EN: ['Delivery rider', 'E-hailing driver', 'Food seller', 'Freelancer', 'Other'],
  BM: ['Rider penghantaran', 'Pemandu e-hailing', 'Penjual makanan', 'Freelancer', 'Lain-lain'],
};

// The saved job is kept in the language used when it was picked.
// Returns its position in the lists (in either language), or -1 if it is not one of them.
export function jobIndex(savedJob) {
  if (!savedJob) return -1;
  const en = JOBS.EN.indexOf(savedJob);
  return en !== -1 ? en : JOBS.BM.indexOf(savedJob);
}

// The saved job in the language on screen now (or as saved, if it is not in the lists)
export function jobLabel(savedJob, language) {
  const index = jobIndex(savedJob);
  return index === -1 ? savedJob || '' : JOBS[language][index];
}
