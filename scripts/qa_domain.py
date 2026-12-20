#!/usr/bin/env python3
"""Domain QA + license guard for canada-age-healthcare-spending-wave."""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "web" / "data" / "provinces.json"


def main() -> None:
    raw = DATA.read_text(encoding="utf-8")
    assert "local_analysis_only" not in raw, "Raw restricted metadata leaked!"
    assert "nhex-series-e1-2026-en.xlsx" not in raw, "Raw CIHI workbook reference leaked!"
    d = json.loads(raw)
    assert d["license_guard"] == "public_stylized_ratios_only"
    assert len(d["provinces"]) == 8 and len(d["age_bands"]) == 8
    print("OK: 8 provinces, 8 stylized public age bands, license guard PASS")


if __name__ == "__main__":
    main()
