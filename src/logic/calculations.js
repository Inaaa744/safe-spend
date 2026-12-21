// calculations.js — works out the Safe-to-Spend amount
import { getTransactions, loadSettings } from './storage';

export const LOW_LIMIT = 10; // show "Running low" below RM10

// Round to 2 decimal places (money)
function round2(n) {
  return Math.round(n * 100) / 100;
}

// Is this date today?
function isToday(isoDate) {
  const d = new Date(isoDate);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

// Work out today's numbers from a list of transactions
export function getTodaySummary(transactions, monthlyBills) {
  const today = transactions.filter((t) => isToday(t.date));

  let earned = 0;
  let workCosts = 0;
  let personalSpent = 0;

  today.forEach((t) => {
    if (t.type === 'income') earned += t.amount;
    else if (t.kind === 'work') workCosts += t.amount;
    else personalSpent += t.amount;
  });

  const billsSetAside = round2((monthlyBills || 0) / 30);
  const keptFromWork = round2(earned - workCosts);
  const personalBudget = round2(keptFromWork - billsSetAside);
  const safeToSpend = round2(personalBudget - personalSpent);

  let status = 'onTrack';
  if (safeToSpend < 0) status = 'overBudget';
  else if (safeToSpend < LOW_LIMIT) status = 'runningLow';

  return {
    earned: round2(earned),
    workCosts: round2(workCosts),
    personalSpent: round2(personalSpent),
    billsSetAside,
    keptFromWork,
    personalBudget,
    safeToSpend,
    // false before today's first income: Safe to Spend is then only bills
    // and spending, so screens show it neutral instead of as a warning
    hasIncome: today.some((t) => t.type === 'income'),
    status, // 'onTrack' | 'runningLow' | 'overBudget'
  };
}

// Main function for the Home screen: loads data and returns today's summary.
// Throws if the data cannot be loaded, rather than working it out from nothing.
export async function getSafeToSpend() {
  const transactions = await getTransactions();
  const settings = await loadSettings();
  return getTodaySummary(transactions, settings.monthlyBills);
}

// Show money as "RM 57.00"
export function formatRM(amount) {
  return 'RM ' + Number(amount).toFixed(2);
}
