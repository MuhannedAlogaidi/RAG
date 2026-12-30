import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib'
import type { Entry } from '../model'

const ink = rgb(0.1, 0.14, 0.23),
  muted = rgb(0.32, 0.38, 0.48),
  accent = rgb(0.31, 0.25, 0.79),
  border = rgb(0.87, 0.89, 0.94)
const width = 595,
  height = 842,
  left = 40,
  right = width - left
export async function recordsPdf(rows: Entry[]) {
  const doc = await PDFDocument.create()
  doc.setTitle('Orbit · Workspace records')
  const normal = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const supported = new Set(normal.getCharacterSet())
  const date = new Date().toISOString().slice(0, 10)
  function newPage() {
    const page = doc.addPage([width, height])
    page.drawRectangle({ x: 0, y: height - 6, width, height: 6, color: accent })
    page.drawText('ORBIT   /   RECORDS', { x: left, y: 795, font: bold, size: 10, color: accent })
    page.drawText('Workspace records', { x: left, y: 759, font: bold, size: 22, color: ink })
    page.drawText(rows.length + ' records   /   ' + date + ' UTC', {
      x: right - 148,
      y: 761,
      font: normal,
      size: 10,
      color: muted,
    })
    page.drawLine({
      start: { x: left, y: 741 },
      end: { x: right, y: 741 },
      color: border,
      thickness: 1,
    })
    return page
  }
  let page = newPage(),
    y = 718
  // The built-in PDF fonts are Latin. Use the browser's font support for other scripts.
  async function line(text: string, size: number, font: PDFFont, color = ink) {
    if (y < 64) {
      page = newPage()
      y = 718
    }
    if ([...text].every((ch) => supported.has(ch.codePointAt(0)!))) {
      page.drawText(text, { x: left, y, font, size, color })
    } else {
      const canvas = document.createElement('canvas')
      canvas.width = (right - left) * 3
      canvas.height = (size + 7) * 3
      const ctx = canvas.getContext('2d')
      if (!ctx) throw Error('Could not render text for this PDF.')
      ctx.scale(3, 3)
      ctx.font = (font === bold ? 'bold ' : '') + size + 'px sans-serif'
      ctx.fillStyle = '#1a243c'
      ctx.fillText(text, 0, size + 1, right - left)
      const image = await doc.embedPng(canvas.toDataURL())
      page.drawImage(image, { x: left, y: y - 6, width: right - left, height: size + 7 })
    }
    y -= size + 5
  }
  async function paragraph(text: string, size: number, font: PDFFont, color = ink) {
    for (const block of text.replaceAll('\t', '    ').split(/\r\n?|\n/)) {
      let buffer = '',
        length = 0
      for (const char of block) {
        const advance = supported.has(char.codePointAt(0)!)
          ? font.widthOfTextAtSize(char, size)
          : size
        if (length + advance > right - left) {
          const at = buffer.lastIndexOf(' ')
          const cut = at > buffer.length / 2 ? at + 1 : buffer.length
          await line(buffer.slice(0, cut), size, font, color)
          buffer = buffer.slice(cut)
          length = Array.from(buffer).reduce(
            (sum, c) =>
              sum + (supported.has(c.codePointAt(0)!) ? font.widthOfTextAtSize(c, size) : size),
            0
          )
        }
        buffer += char
        length += advance
      }
      await line(buffer, size, font, color)
    }
  }
  for (const row of rows) {
    if (y < 160) {
      page = newPage()
      y = 718
    }
    await line('REC-' + row.id + '    /    ' + row.group + '    /    ' + row.phase, 9, bold, accent)
    await paragraph(row.title, 14, bold)
    await line(
      'Estimate: ' + row.estimate + ' h     Reference: ' + (row.reference || '—'),
      10,
      normal,
      muted
    )
    if (row.tags.length) await paragraph('Labels: ' + row.tags.join(' · '), 10, normal, muted)
    if (row.notes) {
      y -= 3
      await paragraph(row.notes, 10, normal)
    }
    y -= 5
    if (y >= 55)
      page.drawLine({ start: { x: left, y }, end: { x: right, y }, color: border, thickness: 0.6 })
    y -= 21
  }
  doc.getPages().forEach((sheet, i) =>
    sheet.drawText('Orbit workspace     /     ' + (i + 1) + ' of ' + doc.getPageCount(), {
      x: left,
      y: 32,
      font: normal,
      size: 9,
      color: muted,
    })
  )
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}
