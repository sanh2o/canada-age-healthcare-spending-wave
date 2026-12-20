# The Silver Tsunami Curve: Canada’s Age-Spending Wave

Interactive fiscal-demography model using **stylized public-report relative age-spending ratios** across **eight Canadian provinces (2024–2045)** to separate pure demographic aging pressure from medical price inflation.

**Live app:** https://sanh2o.github.io/canada-age-healthcare-spending-wave/

> Zero restricted raw workbook rows redistributed. Policy-intuition and educational model only.

## Run Locally
```bash
python3 scripts/build_data.py
node --test tests/model.test.mjs
node scripts/results.mjs
python3 scripts/qa_domain.py
```

## License
MIT (see `LICENSE`).
