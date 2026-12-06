// Data contoh untuk paparan. Nanti kita ganti dengan data sebenar dari src/logic.
export const sampleEntries = [
  { id: '1', title: 'Fuel', sub: 'Today · 10:30 am', type: 'expense', kind: 'work', amount: 15 },
  { id: '2', title: 'GrabFood', sub: 'Today · 8:40 am', type: 'income', kind: null, amount: 80 },
  { id: '3', title: 'Lunch', sub: 'Yesterday · 1:40 pm', type: 'expense', kind: 'personal', amount: 12 },
  { id: '4', title: 'Customer sale', sub: 'Yesterday · 11:00 am', type: 'income', kind: null, amount: 45 },
  { id: '5', title: 'Packaging', sub: 'Yesterday · 9:10 am', type: 'expense', kind: 'work', amount: 30 },
];

export const sampleOverview = {
  income: 1500,
  expenses: 450,
  safe: 750,
  work: 280,
  personal: 170,
};

export const sampleSplit = {
  earned: 120,
  bills: 20,
  work: [
    { id: 'w1', title: 'Petrol', sub: 'RM 15.00 · 10:30 am', amount: 15 },
    { id: 'w2', title: 'Parking', sub: 'RM 10.00 · 11:00 am', amount: 10 },
  ],
  personal: [
    { id: 'p1', title: 'Lunch', sub: 'RM 12.00 · 1:40 pm', amount: 12 },
    { id: 'p2', title: 'Drink', sub: 'RM 6.00 · 3:00 pm', amount: 6 },
  ],
};