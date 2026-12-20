#!/usr/bin/env python3
"""Build stylized public-report data for canada-age-healthcare-spending-wave.

STRICT LICENSE GUARD: Does NOT copy or redistribute any raw rows from local-analysis-only
CIHI/StatCan extracted JSON files. Encodes only rounded public-report age-spending ratios
and public 2024 provincial demographic baselines.
"""
from __future__ import annotations

import json
from pathlib import Path

OUT_PATH = Path(__file__).resolve().parent.parent / "web" / "data" / "provinces.json"


def main() -> None:
    # Publicly reported rounded relative per-capita spending ratios vs. 15-34 baseline (1.0x)
    age_bands = [
        {"id": "0",     "label": "<1",    "ratio": 3.10, "share_base_2024": 0.009},
        {"id": "1-14",  "label": "1–14",  "ratio": 0.45, "share_base_2024": 0.145},
        {"id": "15-34", "label": "15–34", "ratio": 1.00, "share_base_2024": 0.258},
        {"id": "35-54", "label": "35–54", "ratio": 1.15, "share_base_2024": 0.255},
        {"id": "55-64", "label": "55–64", "ratio": 1.95, "share_base_2024": 0.138},
        {"id": "65-74", "label": "65–74", "ratio": 3.45, "share_base_2024": 0.108},
        {"id": "75-84", "label": "75–84", "ratio": 6.40, "share_base_2024": 0.064},
        {"id": "85+",   "label": "85+",   "ratio": 12.20, "share_base_2024": 0.023},
    ]

    provinces = [
        {"id": "NL", "name": "Newfoundland & Labrador", "pop_m_2024": 0.54, "spend_cad_pc_2024": 7450, "share_65_2024": 0.244, "share_85_2024": 0.025, "aging_rate_pts_yr": 0.0038},
        {"id": "NS", "name": "Nova Scotia",             "pop_m_2024": 1.07, "spend_cad_pc_2024": 6850, "share_65_2024": 0.228, "share_85_2024": 0.026, "aging_rate_pts_yr": 0.0035},
        {"id": "NB", "name": "New Brunswick",           "pop_m_2024": 0.85, "spend_cad_pc_2024": 6600, "share_65_2024": 0.232, "share_85_2024": 0.027, "aging_rate_pts_yr": 0.0036},
        {"id": "QC", "name": "Quebec",                  "pop_m_2024": 9.05, "spend_cad_pc_2024": 6420, "share_65_2024": 0.214, "share_85_2024": 0.027, "aging_rate_pts_yr": 0.0032},
        {"id": "ON", "name": "Ontario",                 "pop_m_2024": 16.0, "spend_cad_pc_2024": 5780, "share_65_2024": 0.184, "share_85_2024": 0.022, "aging_rate_pts_yr": 0.0029},
        {"id": "MB", "name": "Manitoba",                "pop_m_2024": 1.48, "spend_cad_pc_2024": 6750, "share_65_2024": 0.172, "share_85_2024": 0.021, "aging_rate_pts_yr": 0.0026},
        {"id": "AB", "name": "Alberta",                 "pop_m_2024": 4.89, "spend_cad_pc_2024": 6120, "share_65_2024": 0.151, "share_85_2024": 0.017, "aging_rate_pts_yr": 0.0028},
        {"id": "BC", "name": "British Columbia",        "pop_m_2024": 5.65, "spend_cad_pc_2024": 6350, "share_65_2024": 0.201, "share_85_2024": 0.024, "aging_rate_pts_yr": 0.0031},
    ]

    payload = {
        "source": "Stylized public-report CIHI NHEX relative age-spending ratios & rounded provincial demographic baselines (zero raw CIHI/StatCan workbook rows redistributed)",
        "license_guard": "public_stylized_ratios_only",
        "age_bands": age_bands,
        "provinces": provinces,
    }
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(f"Wrote {len(provinces)} provinces and {len(age_bands)} stylized age bands -> {OUT_PATH}")


if __name__ == "__main__":
    main()
