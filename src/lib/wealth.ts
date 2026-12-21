export const peso = (n: number | string | null | undefined) =>
  `₱${Number(n ?? 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-PH', { month: 'short', day: '2-digit', year: 'numeric' });

export const fmtDateTime = (d: string) =>
  new Date(d).toLocaleString('en-PH', { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export const TX_LABEL: Record<string, string> = {
  deposit: 'Deposit',
  withdrawal: 'Withdrawal',
  bot_purchase: 'Bot purchase',
  bot_income: 'Bot income',
  commission: 'Team commission',
};
