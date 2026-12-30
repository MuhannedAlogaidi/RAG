import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { dateLabel, type Invoice } from './subscriptions'
export async function invoicePdf(invoice: Invoice) {
  const doc = await PDFDocument.create()
  doc.setTitle('Orbit demo · ' + invoice.id)
  const page = doc.addPage([595, 842])
  const regular = await doc.embedFont(StandardFonts.Helvetica)
  const bold = await doc.embedFont(StandardFonts.HelveticaBold)
  const ink = rgb(0.1, 0.14, 0.23),
    accent = rgb(0.31, 0.25, 0.79),
    gray = rgb(0.32, 0.38, 0.48)
  function write(
    text: string,
    y: number,
    size: number,
    emphasis = false,
    color = ink,
    right = false
  ) {
    const font = emphasis ? bold : regular
    const x = right ? 545 - font.widthOfTextAtSize(text, size) : 50
    page.drawText(text, { x, y, font, size, color })
  }
  const price = '$' + invoice.amount.toFixed(2)
  page.drawRectangle({ x: 0, y: 833, width: 595, height: 9, color: accent })
  write('ORBIT   /   DEMO WORKSPACE', 770, 12, true, accent)
  write('Sample invoice', 704, 30, true)
  write(invoice.id, 707, 15, true, accent, true)
  write(dateLabel(invoice.month), 676, 13, false, gray)
  write(invoice.status, 676, 13, true, ink, true)
  write('SUBSCRIPTION', 575, 10, true, gray)
  write('AMOUNT (USD)', 575, 10, true, gray, true)
  page.drawLine({ start: { x: 50, y: 558 }, end: { x: 545, y: 558 }, thickness: 1, color: accent })
  write(invoice.plan + ' plan · One month', 521, 15, true)
  write(price, 521, 15, true, ink, true)
  write('Demo card ending in ' + invoice.card, 489, 12, false, gray)
  write('Simulated balance', 419, 16, true)
  write(invoice.status === 'Paid' ? '$0.00' : price, 419, 16, true, ink, true)
  write('Fictional invoice for testing only. No payment is due.', 74, 12, true, accent)
  return new Blob([new Uint8Array(await doc.save())], { type: 'application/pdf' })
}
