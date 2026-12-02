"""Write the last two reported US 10-year constant-maturity yields as a small JSON feed."""

import csv
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation
import io
import json
from pathlib import Path
import sys
from urllib.request import urlopen


def latest_observations(text, today):
    rows = csv.DictReader(io.StringIO(text.lstrip('\ufeff')))
    if rows.fieldnames not in (['observation_date', 'DGS10'], ['DATE', 'DGS10']):
        raise ValueError('Unexpected Federal Reserve series or CSV header')
    observations = {}
    for row in rows:
        raw = row['DGS10'].strip()
        if raw in ('.', ''):
            continue
        observed = date.fromisoformat(row[rows.fieldnames[0]])
        try:
            rate = Decimal(raw)
        except InvalidOperation as exc:
            raise ValueError('Invalid rate') from exc
        if not rate.is_finite() or abs(rate) > 100 or observed > today:
            raise ValueError('Implausible observation')
        if observed in observations and rate != observations[observed]:
            raise ValueError('Conflicting same-day observations')
        observations[observed] = rate
    if len(observations) < 2:
        raise ValueError('Two observed business days are required')
    previous, latest = sorted(observations)[-2:]
    if today - latest > timedelta(days=10):
        raise ValueError('Federal Reserve observations have stopped updating')
    return {
        'series': 'DGS10', 'date': latest.isoformat(), 'level': float(observations[latest]),
        'previousDate': previous.isoformat(), 'previous': float(observations[previous]),
    }


def main():
    today = date.today()
    start = today - timedelta(days=40)
    url = f'https://fred.stlouisfed.org/graph/fredgraph.csv?id=DGS10&cosd={start.isoformat()}&coed={today.isoformat()}'
    with urlopen(url, timeout=25) as response:
        payload = response.read(32769)
    if len(payload) > 32768:
        raise ValueError('Unexpectedly large Federal Reserve response')
    data = latest_observations(payload.decode('utf-8'), today)
    Path(sys.argv[1]).write_text(json.dumps(data, indent=2) + '\n', encoding='utf-8')
    print(f"Federal Reserve DGS10: {data['previousDate']} to {data['date']}")


if __name__ == '__main__':
    main()
