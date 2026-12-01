"""Regenerate the demo PDF and its browser previews with ReportLab, Pillow and Poppler."""

import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import simpleSplit
from reportlab.pdfgen.canvas import Canvas

root = Path(__file__).resolve().parents[1]
policy = json.loads((root / "lib/cedar-clinic-policy.json").read_text(encoding="utf-8"))
public = root / "public"
document = public / "cedar-clinic-policy.pdf"
width, height = policy["width"], policy["height"]
left, right = 42, width - 42
palette = (root / "app/folio-colors.css").read_text(encoding="utf-8")


def color(token):
    value = re.search(rf"--{token}:\s*(#[a-f0-9]{{6}});", palette)
    if not value:
        raise ValueError(f"Missing color token: {token}")
    return HexColor(value.group(1))


accent, ink, muted, rule = map(
    color, ("folio-green", "folio-ink-dark", "folio-ink-soft", "folio-edge-dark")
)
canvas = Canvas(str(document), pagesize=(width, height), invariant=1)
canvas.setTitle("Cedar Clinic Appointment and Payment Policy")

for page_number, page in enumerate(policy["pages"], 1):
    canvas.setFillColor(accent)
    canvas.rect(0, height - 8, width, 8, fill=1, stroke=0)
    canvas.setFont("Helvetica-Bold", 13)
    canvas.drawString(left, height - 49, "CEDAR CLINIC")
    canvas.setFont("Helvetica", 11)
    canvas.drawRightString(right, height - 49, "SAMPLE POLICY")
    canvas.setFillColor(muted)
    canvas.setFont("Helvetica", 12)
    canvas.drawString(left, height - 84, "Appointment and payment policy")
    canvas.setFillColor(ink)
    canvas.setFont("Times-Bold", 26)
    canvas.drawString(left, height - 116, page["title"])

    for section_index, section in enumerate(page["sections"]):
        top = height - policy["sectionStart"] - section_index * policy["sectionStep"]
        canvas.setStrokeColor(rule)
        canvas.line(left, top, right, top)
        canvas.setFont("Helvetica-Bold", 13)
        canvas.setFillColor(accent)
        canvas.drawString(left, top - 24, f"{page_number}.{section_index + 1}")
        canvas.setFillColor(ink)
        canvas.drawString(left + 29, top - 24, section["title"])
        lines = simpleSplit(section["text"], "Helvetica", 14, right - left)
        assert 46 + 19 * (len(lines) - 1) < policy["sectionHeight"] - 4, section["id"]
        canvas.setFont("Helvetica", 14)
        for line_index, line in enumerate(lines):
            canvas.drawString(left, top - 46 - 19 * line_index, line)

    canvas.setStrokeColor(rule)
    canvas.line(left, 61, right, 61)
    canvas.setFillColor(muted)
    canvas.setFont("Helvetica", 11)
    canvas.drawString(left, 39, "Fictional policy for the Folio demonstration")
    canvas.drawRightString(right, 39, f"{page_number} / {len(policy['pages'])}")
    canvas.showPage()

canvas.save()
pdf = PdfReader(document)
assert len(pdf.pages) == len(policy["pages"])
for pdf_page, page in zip(pdf.pages, policy["pages"]):
    page_text = " ".join(pdf_page.extract_text().split())
    assert page["title"] in page_text
    for section in page["sections"]:
        assert section["text"] in page_text, section["id"]

with TemporaryDirectory() as temp:
    stem = Path(temp) / "page"
    subprocess.run(["pdftoppm", "-png", "-scale-to-x", "960", "-scale-to-y", "-1", str(document), str(stem)], check=True)
    previews = public / "demos"
    previews.mkdir(exist_ok=True)
    for page_number in range(1, len(policy["pages"]) + 1):
        with Image.open(stem.with_name(f"page-{page_number}.png")) as page_image:
            page_image.save(previews / f"cedar-clinic-policy-{page_number}.webp", quality=90)
