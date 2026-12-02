// Nominal US dollars per pound U3O8 equivalent, weighted by delivered quantity.
// EIA Form EIA-858, 2025 Uranium Marketing Annual Report, Table S1b.
export const uraniumDeliveryPrices = {
  source: 'https://www.eia.gov/uranium/marketing/summarytable1b.php',
  edition: '2025 Uranium Marketing Annual Report',
  rows: [
    {year: 2021, spot: 30.56, term: 34.71},
    {year: 2022, spot: 40.70, term: 38.81},
    {year: 2023, spot: 51.64, term: 42.42},
    {year: 2024, spot: 71.92, term: 50.36},
    {year: 2025, spot: 75.83, term: 55.91},
  ],
};
