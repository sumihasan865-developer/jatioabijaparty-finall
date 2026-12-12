import QRCode from 'qrcode';
import type { Language } from '../data/partyData';

export interface MemberCardData {
  memberId: string;
  name: string;
  district: string;
  mobile: string;
  wing: string;
  topics: string;
  issuedDate: string;
  photoDataUrl?: string;
}

const STORAGE_KEY = 'jap_member_cards_v1';

export function generateJapMemberId(): string {
  const num = String(Math.floor(1000 + Math.random() * 9000));
  return `JAP-2026-${num}`;
}

export function buildQrPayload(card: MemberCardData): string {
  const topicValue = [card.wing, card.topics].filter(Boolean).join(' - ') || 'Primary Member';
  return [
    `Member ID: ${card.memberId}`,
    `Name: ${card.name}`,
    `District: ${card.district}`,
    `Mobile: ${card.mobile}`,
    `Topic: ${topicValue}`,
    `Issued: ${card.issuedDate}`,
    'Party: জাতীয় আবিজা পার্টি (Jatiya Abiza Party)',
  ].join(' | ');
}

export function drawQrMatrixToCanvas(
  ctx: CanvasRenderingContext2D,
  payload: string,
  x: number,
  y: number,
  size: number,
  darkColor = '#09182E',
  lightColor = '#FFFFFF'
): void {
  const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
  const count = qr.modules.size;
  const quietZone = 2;
  const totalModules = count + quietZone * 2;
  const moduleSize = size / totalModules;

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = lightColor;
  ctx.fillRect(x, y, size, size);

  ctx.fillStyle = darkColor;
  for (let row = 0; row < count; row++) {
    for (let col = 0; col < count; col++) {
      if (qr.modules.get(row, col)) {
        const x0 = Math.floor(x + (col + quietZone) * moduleSize);
        const y0 = Math.floor(y + (row + quietZone) * moduleSize);
        const x1 = Math.floor(x + (col + 1 + quietZone) * moduleSize);
        const y1 = Math.floor(y + (row + 1 + quietZone) * moduleSize);
        ctx.fillRect(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0));
      }
    }
  }
  ctx.restore();
}

export function saveMemberCardRecord(card: MemberCardData): void {
  try {
    const existingRaw = localStorage.getItem(STORAGE_KEY);
    const existing: Record<string, MemberCardData> = existingRaw
      ? (JSON.parse(existingRaw) as Record<string, MemberCardData>)
      : {};
    const key = card.memberId.trim().toUpperCase();
    existing[key] = card;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Retry without photo if storage quota is constrained
    try {
      const existingRaw = localStorage.getItem(STORAGE_KEY);
      const existing: Record<string, MemberCardData> = existingRaw
        ? (JSON.parse(existingRaw) as Record<string, MemberCardData>)
        : {};
      const key = card.memberId.trim().toUpperCase();
      const { photoDataUrl: _omitted, ...compactCard } = card;
      existing[key] = compactCard;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
    } catch {
      // Ignore storage errors silently
    }
  }
}

export function findMemberCardRecord(
  memberId: string,
  name?: string
): MemberCardData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const records = JSON.parse(raw) as Record<string, MemberCardData>;
    const normalizedId = memberId.trim().toUpperCase();
    const record = records[normalizedId];
    if (!record) return null;
    if (name && name.trim()) {
      const normalizedInputName = name.trim().toLowerCase();
      const normalizedStoredName = record.name.trim().toLowerCase();
      if (
        normalizedStoredName !== normalizedInputName &&
        !normalizedStoredName.includes(normalizedInputName) &&
        !normalizedInputName.includes(normalizedStoredName)
      ) {
        return null;
      }
    }
    return record;
  } catch {
    return null;
  }
}

export function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('Empty image data'));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const maxDim = 480;
        let targetW = img.naturalWidth || maxDim;
        let targetH = img.naturalHeight || maxDim;
        if (targetW > maxDim || targetH > maxDim) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH / targetW) * maxDim);
            targetW = maxDim;
          } else {
            targetW = Math.round((targetW / targetH) * maxDim);
            targetH = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return ['—'];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.length > 1) {
    let last = lines[maxLines - 1];
    while (ctx.measureText(last).width > maxWidth && last.length > 3) {
      last = `${last.slice(0, -4)}...`;
    }
    lines[maxLines - 1] = last;
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

function drawPartyEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();

  // Outer gold ring
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#0B1F3A';
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  // Inner maroon shield/circle
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = '#7A1C24';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  // 8-point geometric civic crest star
  ctx.beginPath();
  const points = 8;
  const outerR = radius * 0.56;
  const innerR = radius * 0.28;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = '#D4AF37';
  ctx.fill();

  // Center white circle with JAP monogram
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.fillStyle = '#0B1F3A';
  ctx.font = `700 ${Math.round(radius * 0.24)}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('JAP', cx, cy + 1);

  ctx.restore();
}

function drawOfficialSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.14);

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(122, 28, 36, 0.78)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.84, 0, Math.PI * 2);
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(122, 28, 36, 0.72)';
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(122, 28, 36, 0.85)';
  ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OFFICIAL', 0, -14);
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('VERIFIED', 0, 2);
  ctx.font = '600 11px "Noto Sans Bengali", sans-serif';
  ctx.fillText('সদস্য সিল', 0, 18);

  ctx.restore();
}

function drawDefaultAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, 14);
  ctx.clip();

  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#F1F5F9');
  grad.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Subtle decorative crest tint behind silhouette
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.42, w * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(11, 31, 58, 0.07)';
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.arc(x + w / 2, y + h * 0.37, w * 0.19, 0, Math.PI * 2);
  ctx.fillStyle = '#0B1F3A';
  ctx.fill();

  // Shoulders
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.86, w * 0.34, h * 0.25, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#0B1F3A';
  ctx.fill();

  ctx.restore();
}

export async function exportMemberIdCardPng(
  card: MemberCardData,
  lang: Language
): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed cleanly
    }
  }

  const width = 1680;
  const height = 1060;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Outer card surface (#FFFFFF)
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 0, 0, width, height, 36);
  ctx.fill();

  // Subtle security micro-grid lines inside white canvas
  ctx.save();
  drawRoundedRect(ctx, 0, 0, width, height, 36);
  ctx.clip();
  ctx.strokeStyle = 'rgba(11, 31, 58, 0.03)';
  ctx.lineWidth = 1;
  for (let gx = -height; gx < width + height; gx += 28) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx + height, height);
    ctx.stroke();
  }

  // Deep Navy Header Band (#0B1F3A)
  ctx.fillStyle = '#0B1F3A';
  ctx.fillRect(0, 0, width, 240);

  // Maroon Accent Ribbon (#7A1C24)
  ctx.fillStyle = '#7A1C24';
  ctx.fillRect(0, 240, width, 18);

  // Gold metallic accent line below maroon band (#D4AF37)
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, 258, width, 5);

  // Bottom Deep Navy Footer Strip (#0B1F3A)
  ctx.fillStyle = '#0B1F3A';
  ctx.fillRect(0, height - 64, width, 64);

  // Gold top hairline on footer strip
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(0, height - 68, width, 4);
  ctx.restore();

  // Outer Gold Border Frame & Inner Navy Hairline
  ctx.save();
  drawRoundedRect(ctx, 14, 14, width - 28, height - 28, 28);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();
  ctx.restore();

  // Party Crest Logo (User-supplied Official Emblem)
  const logoX = 64;
  const logoY = 48;
  const logoSize = 148;
  try {
    const logoImg = await loadImage('/assets/aistudio/1796826020317_c3d2e60a.jpg');
    ctx.save();
    drawRoundedRect(ctx, logoX - 4, logoY - 4, logoSize + 8, logoSize + 8, 18);
    ctx.fillStyle = '#0B1F3A';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#D4AF37';
    ctx.stroke();

    drawRoundedRect(ctx, logoX, logoY, logoSize, logoSize, 14);
    ctx.clip();
    ctx.drawImage(logoImg, logoX, logoY, logoSize, logoSize);
    ctx.restore();
  } catch {
    drawPartyEmblem(ctx, 138, 122, 74);
  }

  // Party Header Typography
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 54px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx.fillText('জাতীয় আবিজা পার্টি', 242, 114);

  ctx.fillStyle = '#D4AF37';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('JATIYA ABIZA PARTY  ·  OFFICIAL MEMBER CREDENTIAL', 244, 156);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.font = '500 20px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    lang === 'bn'
      ? 'ডিজিটাল প্রাথমিক সদস্য পরিচয়পত্র · বাংলাদেশ'
      : 'Digital Primary Membership Identity Card · Bangladesh',
    244,
    194
  );

  // Top-right Member ID Badge Box
  const badgeW = 350;
  const badgeH = 98;
  const badgeX = width - badgeW - 64;
  const badgeY = 72;
  ctx.save();
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 14);
  ctx.fillStyle = '#7A1C24';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MEMBER ID  ·  সদস্য আইডি', badgeX + badgeW / 2, badgeY + 34);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText(card.memberId, badgeX + badgeW / 2, badgeY + 75);
  ctx.restore();

  // Left Column: Member Photo Frame
  const photoX = 72;
  const photoY = 314;
  const photoW = 310;
  const photoH = 380;

  ctx.save();
  drawRoundedRect(ctx, photoX - 6, photoY - 6, photoW + 12, photoH + 12, 18);
  ctx.fillStyle = '#0B1F3A';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();
  ctx.restore();

  if (card.photoDataUrl) {
    try {
      const img = await loadImage(card.photoDataUrl);
      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 14);
      ctx.clip();
      const imgRatio = img.width / img.height;
      const boxRatio = photoW / photoH;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, photoX, photoY, photoW, photoH);
      ctx.restore();
    } catch {
      drawDefaultAvatar(ctx, photoX, photoY, photoW, photoH);
    }
  } else {
    drawDefaultAvatar(ctx, photoX, photoY, photoW, photoH);
  }

  // Verified Wing Strip directly under Photo
  const wingBoxY = photoY + photoH + 24;
  ctx.save();
  drawRoundedRect(ctx, photoX - 6, wingBoxY, photoW + 12, 68, 12);
  ctx.fillStyle = '#7A1C24';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '700 22px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(card.wing, photoX + photoW / 2, wingBoxY + 42, photoW - 16);
  ctx.restore();

  // Middle Column: Member Details
  const infoX = 448;
  const infoMaxW = 790;
  ctx.textAlign = 'left';

  // Name Header
  ctx.fillStyle = '#7A1C24';
  ctx.font = '700 20px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    lang === 'bn' ? 'সদস্যের পূর্ণ নাম  ·  FULL NAME' : 'FULL MEMBER NAME',
    infoX,
    346
  );

  ctx.fillStyle = '#0B1F3A';
  ctx.font = '700 46px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  const nameLines = wrapLines(ctx, card.name, infoMaxW, 2);
  nameLines.forEach((line, idx) => {
    ctx.fillText(line, infoX, 402 + idx * 54);
  });

  const dividerY = nameLines.length > 1 ? 484 : 434;
  ctx.fillStyle = '#D4AF37';
  ctx.fillRect(infoX, dividerY, infoMaxW, 3);

  // Two-column metadata grid inside card
  const row1Y = dividerY + 52;
  const col2X = infoX + 410;

  // District
  ctx.fillStyle = '#7A1C24';
  ctx.font = '700 18px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('জেলা  ·  DISTRICT', infoX, row1Y);
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '600 27px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(card.district, infoX, row1Y + 38, 380);

  // Mobile
  ctx.fillStyle = '#7A1C24';
  ctx.font = '700 18px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('মোবাইল  ·  MOBILE', col2X, row1Y);
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '700 27px "JetBrains Mono", monospace';
  ctx.fillText(card.mobile, col2X, row1Y + 38, 360);

  const row2Y = row1Y + 106;

  // Issue Date
  ctx.fillStyle = '#7A1C24';
  ctx.font = '700 18px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('নিবন্ধনের তারিখ  ·  ISSUED DATE', infoX, row2Y);
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '600 25px "Plus Jakarta Sans", "Noto Sans Bengali", sans-serif';
  ctx.fillText(card.issuedDate, infoX, row2Y + 38, 380);

  // Priority Topics
  ctx.fillStyle = '#7A1C24';
  ctx.font = '700 18px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('আগ্রহের বিষয়  ·  FOCUS AREAS', col2X, row2Y);
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '600 23px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  const topicLines = wrapLines(ctx, card.topics || '—', 370, 2);
  topicLines.forEach((line, idx) => {
    ctx.fillText(line, col2X, row2Y + 36 + idx * 32);
  });

  // Official Seal & Signature Area (bottom-middle)
  const sealY = 855;
  drawOfficialSeal(ctx, infoX + 76, sealY, 58);

  // Signature graphic + label
  const sigX = infoX + 220;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sigX, sealY + 12);
  ctx.bezierCurveTo(sigX + 35, sealY - 26, sigX + 68, sealY + 24, sigX + 115, sealY - 12);
  ctx.bezierCurveTo(sigX + 145, sealY - 32, sigX + 180, sealY + 14, sigX + 235, sealY - 4);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0B1F3A';
  ctx.stroke();

  ctx.fillStyle = '#7A1C24';
  ctx.fillRect(sigX - 10, sealY + 26, 270, 2);

  ctx.fillStyle = '#0B1F3A';
  ctx.font = '600 18px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText('অনুমোদিত স্বাক্ষর · অফিসিয়াল সিল', sigX - 10, sealY + 54);
  ctx.restore();

  // Right Column: Scannable QR Code Panel (Rendered directly onto Canvas)
  const qrSize = 276;
  const qrX = width - qrSize - 68;
  const qrY = 576;

  ctx.save();
  drawRoundedRect(ctx, qrX - 18, qrY - 18, qrSize + 36, qrSize + 84, 18);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#0B1F3A';
  ctx.stroke();

  // Gold corner frame accent around QR box
  drawRoundedRect(ctx, qrX - 12, qrY - 12, qrSize + 24, qrSize + 72, 14);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#D4AF37';
  ctx.stroke();
  ctx.restore();

  drawQrMatrixToCanvas(ctx, buildQrPayload(card), qrX, qrY, qrSize, '#09182E', '#FFFFFF');

  ctx.fillStyle = '#7A1C24';
  ctx.textAlign = 'center';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.fillText(card.memberId, qrX + qrSize / 2, qrY + qrSize + 26);
  ctx.fillStyle = '#0B1F3A';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SCAN TO VERIFY MEMBER', qrX + qrSize / 2, qrY + qrSize + 48);

  // Footer Strip Text
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'left';
  ctx.font = '600 19px "Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'জাতীয় আবিজা পার্টি · কেন্দ্রীয় সদস্যপদ ও শৃঙ্খলা পরিষদ',
    68,
    height - 25
  );

  ctx.fillStyle = '#D4AF37';
  ctx.textAlign = 'right';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('VALID DIGITAL CREDENTIAL  ·  2026', width - 68, height - 25);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((result) => resolve(result), 'image/png', 1.0)
  );
  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${card.memberId}-id-card.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 2500);
  } else {
    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${card.memberId}-id-card.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
