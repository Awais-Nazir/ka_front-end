"""Regenerate the demo PDF and its browser previews with Playwright Chromium, pypdfium2, Pillow, and pypdf."""

import html
import json
from pathlib import Path

from PIL import Image
from pypdf import PdfReader
import pypdfium2 as pdfium
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
policy = json.loads((root / "lib/cedar-clinic-policy.json").read_text(encoding="utf-8"))
public = root / "public"
document = public / "cedar-clinic-policy.pdf"
width, height = policy["width"], policy["height"]

# Subtle clinic summary metadata keyed by page number for realistic printed table rows
page_meta = {
    1: [
        ("Consultations", "24 hrs notice"),
        ("Procedures", "48 hrs notice"),
        ("Late grace", "10 minutes"),
    ],
    2: [
        ("Booking deposit", "Applied to bill"),
        ("Card refund", "5-7 business days"),
        ("Itemized receipt", "2 business days"),
    ],
}


def render_page_html(page_number: int, page: dict) -> str:
    summary_cells = "".join(
        f'<div class="meta-cell"><span class="meta-k">{html.escape(k)}</span><span class="meta-v">{html.escape(v)}</span></div>'
        for k, v in page_meta[page_number]
    )
    sections_html = []
    for idx, section in enumerate(page["sections"]):
        top_px = policy["sectionStart"] + idx * policy["sectionStep"]
        code = f"{page_number}.{idx + 1}"
        sections_html.append(
            f"""
            <article class="clause" style="top: {top_px}px; height: {policy['sectionHeight']}px;">
              <div class="clause-head">
                <span class="clause-num">{code}</span>
                <h2>{html.escape(section['title'])}</h2>
              </div>
              <p>{html.escape(section['text'])}</p>
            </article>
            """
        )

    return f"""
    <section class="sheet">
      <div class="sheet-top-bar"></div>
      <header class="letterhead">
        <div class="brand-lockup">
          <svg class="clinic-mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="1.5" y="1.5" width="21" height="21" rx="4" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M12 6.5v11M6.5 12h11" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <div>
            <div class="clinic-name">CEDAR CLINIC</div>
            <div class="clinic-address">418 North Oak St, Suite 200 · (555) 234-8910 · Mon–Sat 08:00–18:00</div>
          </div>
        </div>
        <div class="doc-badge">
          <span class="doc-ref">SAMPLE POLICY · CC-04</span>
          <span class="doc-eff">Effective Jan 2026</span>
        </div>
      </header>

      <div class="title-block">
        <div class="eyebrow-row">
          <span>Patient Appointment &amp; Payment Policy</span>
          <span>Desk &amp; Online Bookings</span>
        </div>
        <h1>{html.escape(page['title'])}</h1>
      </div>

      <div class="summary-strip" role="presentation">{summary_cells}</div>

      {"".join(sections_html)}

      <footer class="sheet-footer">
        <div class="small-print">
          Small print: Deposits cover one reserved slot per patient. Billing &amp; itemized insurer receipts follow standard clinic schedules.
        </div>
        <div class="footer-meta">
          <span>Fictional policy for the Folio demonstration · appointments@cedarclinic.example</span>
          <span class="page-num">Page {page_number} of {len(policy['pages'])}</span>
        </div>
      </footer>
    </section>
    """


full_html = f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  @page {{
    size: {width}px {height}px;
    margin: 0;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: {width}px;
    background: #ffffff;
    color: #111827;
    font-family: "Segoe UI", Arial, Helvetica, sans-serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }}
  .sheet {{
    position: relative;
    width: {width}px;
    height: {height}px;
    background: #ffffff;
    overflow: hidden;
    page-break-after: always;
  }}
  .sheet:last-child {{
    page-break-after: auto;
  }}
  .sheet-top-bar {{
    position: absolute;
    inset: 0 0 auto 0;
    height: 6px;
    background: #0f172a;
  }}
  .letterhead {{
    position: absolute;
    top: 17px;
    left: 42px;
    right: 42px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 9px;
    border-bottom: 1.2px solid #cbd5e1;
  }}
  .brand-lockup {{
    display: flex;
    align-items: center;
    gap: 8px;
  }}
  .clinic-mark {{
    width: 22px;
    height: 22px;
    flex: none;
  }}
  .clinic-name {{
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    color: #0f172a;
    line-height: 1.15;
  }}
  .clinic-address {{
    font-size: 7.5px;
    color: #475569;
    margin-top: 1px;
  }}
  .doc-badge {{
    text-align: right;
    font-variant-numeric: tabular-nums;
  }}
  .doc-ref {{
    display: block;
    font-size: 7.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: #334155;
  }}
  .doc-eff {{
    display: block;
    font-size: 7px;
    color: #64748b;
    margin-top: 1px;
  }}
  .title-block {{
    position: absolute;
    top: 56px;
    left: 42px;
    right: 42px;
  }}
  .eyebrow-row {{
    display: flex;
    justify-content: space-between;
    font-size: 8.5px;
    font-weight: 600;
    color: #475569;
    letter-spacing: 0.02em;
    margin-bottom: 3px;
  }}
  h1 {{
    font-family: Georgia, "Times New Roman", serif;
    font-size: 21px;
    font-weight: 700;
    line-height: 1.15;
    color: #0f172a;
    letter-spacing: -0.015em;
  }}
  .summary-strip {{
    position: absolute;
    top: 109px;
    left: 42px;
    right: 42px;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    border: 1px solid #cbd5e1;
    border-radius: 3px;
    background: #f8fafc;
    font-variant-numeric: tabular-nums;
  }}
  .meta-cell {{
    padding: 4.5px 8px;
    border-right: 1px solid #cbd5e1;
  }}
  .meta-cell:last-child {{
    border-right: none;
  }}
  .meta-k {{
    display: block;
    font-size: 7px;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #64748b;
  }}
  .meta-v {{
    display: block;
    font-size: 9px;
    font-weight: 700;
    color: #0f172a;
    margin-top: 1px;
  }}
  .clause {{
    position: absolute;
    left: 42px;
    right: 42px;
    padding-top: 11px;
    border-top: 1px solid #cbd5e1;
  }}
  .clause-head {{
    display: flex;
    align-items: baseline;
    gap: 8px;
    margin-bottom: 6px;
  }}
  .clause-num {{
    font-family: Consolas, "Courier New", monospace;
    font-size: 10.5px;
    font-weight: 700;
    color: #1e293b;
    padding: 1px 5px;
    border: 1px solid #cbd5e1;
    border-radius: 2px;
    background: #f8fafc;
  }}
  .clause h2 {{
    font-size: 12.5px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.25;
  }}
  .clause p {{
    font-size: 11.4px;
    line-height: 1.48;
    color: #1e293b;
  }}
  .sheet-footer {{
    position: absolute;
    left: 42px;
    right: 42px;
    bottom: 20px;
    padding-top: 8px;
    border-top: 1px solid #cbd5e1;
  }}
  .small-print {{
    font-size: 7.6px;
    line-height: 1.38;
    color: #64748b;
    margin-bottom: 6px;
  }}
  .footer-meta {{
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 8.5px;
    color: #475569;
    font-variant-numeric: tabular-nums;
  }}
  .page-num {{
    font-weight: 700;
    color: #0f172a;
  }}
</style>
</head>
<body>
{"".join(render_page_html(i, p) for i, p in enumerate(policy["pages"], 1))}
</body>
</html>
"""

chrome_exe = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
launch_kwargs = {"executable_path": str(chrome_exe)} if chrome_exe.exists() else {}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, **launch_kwargs)
    page = browser.new_page(viewport={"width": width, "height": height})
    page.set_content(full_html, wait_until="load")
    page.pdf(
        path=str(document),
        width=f"{width}px",
        height=f"{height}px",
        print_background=True,
        margin={"top": "0px", "right": "0px", "bottom": "0px", "left": "0px"},
        prefer_css_page_size=True,
    )
    browser.close()

pdf = PdfReader(document)
assert len(pdf.pages) == len(policy["pages"]), f"Expected {len(policy['pages'])} pages, got {len(pdf.pages)}"
for pdf_page, page_spec in zip(pdf.pages, policy["pages"]):
    page_text = " ".join(pdf_page.extract_text().split())
    assert page_spec["title"] in page_text, f"Missing title {page_spec['title']} in {page_text!r}"
    for section in page_spec["sections"]:
        assert section["text"] in page_text, f"Missing section text for {section['id']}"

previews = public / "demos"
previews.mkdir(exist_ok=True)
doc = pdfium.PdfDocument(str(document))
for page_number in range(1, len(doc) + 1):
    pdf_page = doc[page_number - 1]
    scale = 960 / pdf_page.get_width()
    pil_image: Image.Image = pdf_page.render(scale=scale).to_pil()
    pil_image.save(previews / f"cedar-clinic-policy-{page_number}.webp", quality=92)

print(f"Generated {document} and {len(doc)} WebP previews successfully.")
