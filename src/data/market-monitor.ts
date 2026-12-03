// These index closes are editorial observations. Refresh only against a dated source.
export const equityCloses = [
  {
    id: 'sp500', name: 'S&P 500', market: 'US · cash index', date: '2026-12-02', previousDate: '2026-12-01',
    level: 7401.26, previous: 7404.20, session: '16:00 ET close',
    source: 'Associated Press', url: 'https://apnews.com/article/c1173ba9d2de1ad739902e9b68c62b5e',
  },
  {
    id: 'nasdaq-composite', name: 'Nasdaq Composite', market: 'US · cash index', date: '2026-12-02', previousDate: '2026-12-01',
    level: 24689.01, previous: 24800.05, session: '16:00 ET close',
    source: 'Associated Press', url: 'https://apnews.com/article/c1173ba9d2de1ad739902e9b68c62b5e',
  },
  {
    id: 'hang-seng', name: 'Hang Seng Index', market: 'Hong Kong · cash index', date: '2026-12-03', previousDate: '2026-12-02',
    level: 22536.62, previous: 22663.35, session: '16:08 HKT close',
    source: 'Hong Kong China News Agency', url: 'https://www.hkcna.hk/hk/content/s6b112fffe4b0f1a1d8db04ce.html',
  },
];
export const treasuryClose = {
  series: 'DGS10', date: '2026-12-01', previousDate: '2026-11-30', level: 5.06, previous: 4.93,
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
