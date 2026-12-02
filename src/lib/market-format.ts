type Quote = { value: number; unit: string; weeklyChange: number | null; changeUnit: '%' | 'bp' | 'pp' | null };

export function levelText(quote: Quote, compact = false) {
  const amount = quote.value.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (quote.unit === '%') return amount + '%';
  if (quote.unit === 'index points') return compact ? amount : amount + ' points';
  return amount + ' ' + quote.unit;
}

export function changeText(quote: Quote) {
  if (quote.weeklyChange === null || !quote.changeUnit) return 'Unavailable';
  const amount = quote.weeklyChange.toLocaleString('en-GB', {
    signDisplay: 'exceptZero', minimumFractionDigits: quote.changeUnit === '%' ? 2 : 0, maximumFractionDigits: 2,
  });
  return quote.changeUnit === '%' ? amount + '%' : amount + ' ' + quote.changeUnit;
}
