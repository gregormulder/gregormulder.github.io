// These two closes are editorial observations. Refresh only against a dated source.
export const equityCloses = [
  {
    id: 'sp500', name: 'S&P 500', market: 'US · cash index', date: '2026-12-01', previousDate: '2026-11-30',
    level: 7404.20, previous: 7344.73, session: '16:00 ET close',
    source: 'Associated Press', url: 'https://apnews.com/article/75aba9fb5759b3e8046092cf4f69f3f3',
  },
  {
    id: 'nasdaq-composite', name: 'Nasdaq Composite', market: 'US · cash index', date: '2026-12-01', previousDate: '2026-11-30',
    level: 24800.05, previous: 24479.21, session: '16:00 ET close',
    source: 'Associated Press', url: 'https://apnews.com/article/75aba9fb5759b3e8046092cf4f69f3f3',
  },
  {
    id: 'hang-seng', name: 'Hang Seng Index', market: 'Hong Kong · cash index', date: '2026-12-02', previousDate: '2026-12-01',
    level: 22663.35, previous: 22800.89, session: '16:08 HKT close',
    source: 'Hang Seng Indexes', url: 'https://www.hsi.com.hk/en-hk/indexes/all-indexes/index-details/?seriesCode=hsi',
  },
];
export const treasuryClose = {
  series: 'DGS10', date: '2026-11-30', previousDate: '2026-11-27', level: 4.93, previous: 4.94,
};
export const treasurySource = 'https://fred.stlouisfed.org/series/DGS10';

export function formatDailyDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'}).format(new Date(`${value}T00:00:00Z`));
}
export function formatLevel(level: number) {
  return level.toLocaleString('en-GB', {minimumFractionDigits:2,maximumFractionDigits:2});
}
export function signed(value: number, digits: number) {
  return value.toLocaleString('en-GB', {minimumFractionDigits:digits,maximumFractionDigits:digits,signDisplay:'exceptZero'});
}
