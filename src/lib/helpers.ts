import { jsPDF } from 'jspdf';
import {
  DayOfWeek,
  MenuCategory,
  MenuItem,
  OrderLine,
  OrderType,
  SiteSettings,
} from '../types';

export function formatPkr(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr || '0');
  if (Number.isNaN(h)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export interface OpenStatus {
  isOpen: boolean;
  isClosedDay: boolean;
  nextLabel: string;
}

export function getOpenStatus(
  openTime: string,
  closeTime: string,
  closedDay: DayOfWeek,
): OpenStatus {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Karachi',
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
    const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '12');
    const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');
    const hour = hourRaw === 24 ? 0 : hourRaw;
    const nowMin = hour * 60 + minute;

    if (closedDay !== 'None' && weekday.toLowerCase() === closedDay.toLowerCase()) {
      return { isOpen: false, isClosedDay: true, nextLabel: formatTime12h(openTime) };
    }

    const [oh, om] = openTime.split(':').map(Number);
    const [ch, cm] = closeTime.split(':').map(Number);
    const openMin = oh * 60 + (om || 0);
    const closeMinRaw = ch * 60 + (cm || 0);
    const closeMin = closeMinRaw <= openMin ? closeMinRaw + 1440 : closeMinRaw;
    const adjustedNow = nowMin < openMin && closeMinRaw <= openMin ? nowMin + 1440 : nowMin;

    const isOpen = adjustedNow >= openMin && adjustedNow < closeMin;
    return {
      isOpen,
      isClosedDay: false,
      nextLabel: isOpen ? formatTime12h(closeTime) : formatTime12h(openTime),
    };
  } catch {
    return { isOpen: true, isClosedDay: false, nextLabel: formatTime12h(closeTime) };
  }
}

export function cleanWhatsappNumber(num: string): string {
  const digits = num.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  const clean = cleanWhatsappNumber(whatsappNumber);
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppSingleDishUrl(
  settings: SiteSettings,
  item: MenuItem,
  size: 'Single' | 'Family',
): string {
  const price = size === 'Family' && item.familyPrice !== null ? item.familyPrice : item.singlePrice;
  const lines = [
    `Assalam-o-Alaikum Maza Wok!`,
    `I would like to order:`,
    `- 1x ${item.name} (${size}) - ${formatPkr(price)}`,
    ``,
    `Please confirm availability and delivery/pickup time.`,
  ];
  return buildWhatsAppUrl(settings.whatsappNumber, lines.join('\n'));
}

export function buildWhatsAppOrderMessage(params: {
  orderRef: string;
  orderType: OrderType;
  customerName: string;
  customerPhone: string;
  deliveryZone?: string;
  address?: string;
  landmark?: string;
  notes?: string;
  items: OrderLine[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
}): string {
  const typeLabel =
    params.orderType === 'delivery'
      ? 'Delivery'
      : params.orderType === 'takeaway'
        ? 'Takeaway'
        : 'Dine-in';

  const itemLines = params.items.map(
    (it) => `- ${it.qty}x ${it.name} (${it.size}) = ${formatPkr(it.qty * it.unitPrice)}`,
  );

  const lines = [
    `Assalam-o-Alaikum Maza Wok!`,
    `New Website Order: ${params.orderRef}`,
    `Order Type: ${typeLabel}`,
    ``,
    `Items:`,
    ...itemLines,
    ``,
    `Subtotal: ${formatPkr(params.subtotalPkr)}`,
  ];

  if (params.orderType === 'delivery') {
    lines.push(`Delivery Charge: ${formatPkr(params.deliveryFeePkr)}`);
  }
  lines.push(`Total: ${formatPkr(params.totalPkr)} (Cash)`);
  lines.push(``);
  lines.push(`Customer Details:`);
  lines.push(`Name: ${params.customerName}`);
  lines.push(`Phone: ${params.customerPhone}`);

  if (params.orderType === 'delivery') {
    if (params.deliveryZone) lines.push(`Area: ${params.deliveryZone}`);
    if (params.address) lines.push(`Address: ${params.address}`);
    if (params.landmark) lines.push(`Landmark: ${params.landmark}`);
  }
  if (params.notes) {
    lines.push(`Notes: ${params.notes}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppBookingMessage(params: {
  customerName: string;
  phone: string;
  date: string;
  time: string;
  guests: number;
  occasion: string;
  notes?: string;
}): string {
  const lines = [
    `Assalam-o-Alaikum Maza Wok!`,
    `Table / Event Booking Request:`,
    `Name: ${params.customerName}`,
    `Phone: ${params.phone}`,
    `Date: ${params.date}`,
    `Time: ${formatTime12h(params.time)}`,
    `Guests: ${params.guests}`,
    `Occasion: ${params.occasion}`,
  ];
  if (params.notes) lines.push(`Notes: ${params.notes}`);
  lines.push(``);
  lines.push(`Please confirm availability.`);
  return lines.join('\n');
}

export function buildMailtoUrl(
  settings: SiteSettings,
  subject: string,
  body: string,
): string {
  const cc = settings.emailSecondary ? `&cc=${encodeURIComponent(settings.emailSecondary)}` : '';
  return `mailto:${encodeURIComponent(settings.emailPrimary)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}${cc}`;
}

export function generateOrderRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  const now = new Date();
  const stamp = `${String(now.getDate()).padStart(2, '0')}${String(now.getMonth() + 1).padStart(2, '0')}`;
  return `MW-${stamp}-${suffix}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugifyId(input: string, fallbackPrefix = 'item'): string {
  const slug = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return slug || generateDocId(fallbackPrefix);
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  return (
    url.length <= 500 &&
    (/^\/[a-zA-Z0-9._\-/]+$/.test(url) || /^https:\/\/[a-zA-Z0-9._\-/?=&%+#~:,]+$/.test(url))
  );
}

export function isSafeWebUrl(url: string): boolean {
  if (!url) return true;
  return url.length <= 400 && /^https:\/\/[a-zA-Z0-9._\-/?=&%+#~:,@]+$/.test(url);
}

export function formatPhoneTel(phone: string): string {
  return `tel:${phone.replace(/[^0-9+]/g, '')}`;
}

export function getDirectionsUrl(address: string, placeUri?: string): string {
  if (placeUri && placeUri.startsWith('https://')) return placeUri;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`Maza Wok, ${address}`)}`;
}

export function exportMenuPdf(
  settings: SiteSettings,
  categories: MenuCategory[],
  items: MenuItem[],
): void {
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 44;
  let y = 0;

  const drawHeader = (isFirst: boolean) => {
    if (isFirst) {
      pdf.setFillColor(27, 55, 56);
      pdf.rect(0, 0, pageW, 108, 'F');
      pdf.setTextColor(246, 243, 236);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(26);
      pdf.text('Maza Wok', margin, 48);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(11);
      pdf.setTextColor(230, 207, 146);
      pdf.text('Chinese & Thai Cafe  |  RTA Plaza, G-15 Markaz, Islamabad', margin, 68);
      pdf.setTextColor(220, 230, 228);
      pdf.setFontSize(9.5);
      const phones = [settings.phonePrimary, settings.phoneSecondary].filter(Boolean).join('  |  ');
      const emails = [settings.emailPrimary, settings.emailSecondary].filter(Boolean).join('  |  ');
      pdf.text(`Call / WhatsApp: ${phones}   |   ${emails}`, margin, 86);
      y = 132;
      pdf.setTextColor(74, 86, 86);
      pdf.setFont('helvetica', 'italic');
      pdf.setFontSize(9);
      pdf.text('All prices in PKR. Single serves 1 person; Family serves 3-4 people.', margin, y);
      y += 20;
    } else {
      y = 48;
    }
  };

  drawHeader(true);

  const sortedCats = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  for (const cat of sortedCats) {
    const catItems = items
      .filter((i) => i.categoryId === cat.id && i.available)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    if (catItems.length === 0) continue;

    if (y > pageH - 120) {
      pdf.addPage();
      drawHeader(false);
    }

    pdf.setFont('times', 'bold');
    pdf.setFontSize(15);
    pdf.setTextColor(110, 31, 42);
    pdf.text(cat.name, margin, y);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(74, 86, 86);
    pdf.text('Single', pageW - margin - 92, y, { align: 'right' });
    pdf.text('Family', pageW - margin, y, { align: 'right' });

    y += 7;
    pdf.setDrawColor(49, 93, 94);
    pdf.setLineWidth(0.8);
    pdf.line(margin, y, pageW - margin, y);
    y += 16;

    for (const item of catItems) {
      if (y > pageH - 54) {
        pdf.addPage();
        drawHeader(false);
      }
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10.5);
      pdf.setTextColor(29, 40, 40);
      const label = item.badge ? `${item.name}  (${item.badge})` : item.name;
      pdf.text(label, margin, y, { maxWidth: pageW - margin * 2 - 155 });

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(10);
      pdf.text(`${item.singlePrice.toLocaleString('en-PK')}`, pageW - margin - 92, y, {
        align: 'right',
      });
      pdf.text(
        item.familyPrice !== null ? `${item.familyPrice.toLocaleString('en-PK')}` : '-',
        pageW - margin,
        y,
        { align: 'right' },
      );

      y += 6;
      pdf.setDrawColor(224, 218, 205);
      pdf.setLineWidth(0.4);
      pdf.line(margin, y, pageW - margin, y);
      y += 14;
    }

    y += 10;
  }

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.setTextColor(100, 110, 110);
  pdf.text(
    `Allergen notice: Dishes may contain seafood, nuts, soy, gluten, egg, or dairy.  |  ${settings.address}`,
    margin,
    pageH - 26,
  );

  pdf.save('Maza-Wok-Menu-PKR.pdf');
}
