#!/usr/bin/env python3
"""สร้าง data/docs-index.json ให้น้องพร้อมค้นข้อความในคู่มือ (ต้องมีคำสั่ง pdftotext ของ poppler)

รันจากโฟลเดอร์หลักทุกครั้งที่เปลี่ยนไฟล์ใน docs/ แล้วเปลี่ยน VER ใน sw.js:
    python3 tools/docs-index.py
"""
import json, re, subprocess, sys

# ลำดับในรายการ SOPS ของ index.html (0 = SOP, 1 = สูตรตำรับ, 3 = คู่มือผู้ป่วย) กับไฟล์
DOCS = [(0, "docs/sop-sterile.pdf"), (1, "docs/formulary.pdf"), (3, "docs/chemo-patient.pdf")]
# หัวและท้ายกระดาษที่ซ้ำทุกหน้า ช่องลงนาม และแบบฟอร์มเปล่า
DROP = re.compile(r"^(Aranyaprathet Hospital - Pharmacy \|.*|เอกสารควบคุม · ฉบับปรับปรุง.*|[.…_/\s☐✓]*|รูปที่ \d+.*)$")


def lines(page):
    out = []
    for raw in page.split("\n"):
        s = raw.replace("ํา", "ำ").replace("\u200b", "").replace("\ufeff", "")
        s = re.sub(r"[.…_]{4,}", "…", s)
        s = re.sub(r"\s+", " ", s).strip()
        if s and not DROP.match(s):
            out.append(s)
    return out


docs = []
for i, path in DOCS:
    text = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", path, "-"], capture_output=True, check=True).stdout.decode()
    pages = [[n, "\n".join(lines(p))] for n, p in enumerate(text.split("\f"), 1)]
    docs.append({"i": i, "p": [p for p in pages if len(p[1]) > 60]})

with open("data/docs-index.json", "w", encoding="utf-8") as f:
    json.dump({"docs": docs}, f, ensure_ascii=False, separators=(",", ":"))
print(", ".join(f"{d['i']}: {len(d['p'])} หน้า" for d in docs), file=sys.stderr)
