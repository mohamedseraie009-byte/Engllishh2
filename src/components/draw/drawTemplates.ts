import type { CycleId } from '../../types/curriculum';

export interface DrawColorSwatch {
  id: string;
  name: string;
  nameAr: string;
  nameFr: string;
  hex: string;
  rgb: [number, number, number];
}

export const DRAW_COLOR_PALETTE: DrawColorSwatch[] = [
  { id: 'red', name: 'red', nameAr: 'أحمر', nameFr: 'rouge', hex: '#ef4444', rgb: [239, 68, 68] },
  { id: 'blue', name: 'blue', nameAr: 'أزرق', nameFr: 'bleu', hex: '#3b82f6', rgb: [59, 130, 246] },
  { id: 'yellow', name: 'yellow', nameAr: 'أصفر', nameFr: 'jaune', hex: '#facc15', rgb: [250, 204, 21] },
  { id: 'green', name: 'green', nameAr: 'أخضر', nameFr: 'vert', hex: '#22c55e', rgb: [34, 197, 94] },
  { id: 'orange', name: 'orange', nameAr: 'برتقالي', nameFr: 'orange', hex: '#f97316', rgb: [249, 115, 22] },
  { id: 'purple', name: 'purple', nameAr: 'بنفسجي', nameFr: 'violet', hex: '#a855f7', rgb: [168, 85, 247] },
  { id: 'pink', name: 'pink', nameAr: 'وردي', nameFr: 'rose', hex: '#ec4899', rgb: [236, 72, 153] },
  { id: 'sky', name: 'sky blue', nameAr: 'سماوي', nameFr: 'bleu ciel', hex: '#06b6d4', rgb: [6, 182, 212] },
  { id: 'brown', name: 'brown', nameAr: 'بني', nameFr: 'marron', hex: '#92400e', rgb: [146, 64, 14] },
  { id: 'black', name: 'black', nameAr: 'أسود', nameFr: 'noir', hex: '#1e293b', rgb: [30, 41, 59] },
];

export function hexToRgbTuple(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return [
      parseInt(cleaned.slice(0, 2), 16),
      parseInt(cleaned.slice(2, 4), 16),
      parseInt(cleaned.slice(4, 6), 16),
    ];
  }
  return [239, 68, 68];
}

export interface GuidedColorChallenge {
  id: 'apple' | 'sun' | 'bag' | 'tree' | 'cat' | 'flower';
  word: string;
  targetColorId: string;
  instructionEn: string;
  hintAr: string;
  hintFr: string;
}

export const GUIDED_COLOR_CHALLENGES: GuidedColorChallenge[] = [
  {
    id: 'apple',
    word: 'apple',
    targetColorId: 'red',
    instructionEn: 'Color the apple red.',
    hintAr: 'اختر اللون الأحمر ولوّن التفاحة.',
    hintFr: 'Choisis le rouge et colorie la pomme.',
  },
  {
    id: 'sun',
    word: 'sun',
    targetColorId: 'yellow',
    instructionEn: 'Color the sun yellow.',
    hintAr: 'اختر اللون الأصفر ولوّن الشمس.',
    hintFr: 'Choisis le jaune et colorie le soleil.',
  },
  {
    id: 'bag',
    word: 'school bag',
    targetColorId: 'blue',
    instructionEn: 'Color the school bag blue.',
    hintAr: 'اختر اللون الأزرق ولوّن الحقيبة المدرسية.',
    hintFr: 'Choisis le bleu et colorie le cartable.',
  },
  {
    id: 'tree',
    word: 'tree',
    targetColorId: 'green',
    instructionEn: 'Color the tree green.',
    hintAr: 'اختر اللون الأخضر ولوّن أوراق الشجرة.',
    hintFr: 'Choisis le vert et colorie l’arbre.',
  },
  {
    id: 'cat',
    word: 'cat',
    targetColorId: 'orange',
    instructionEn: 'Color the cat orange.',
    hintAr: 'اختر اللون البرتقالي ولوّن القط.',
    hintFr: 'Choisis l’orange et colorie le chat.',
  },
  {
    id: 'flower',
    word: 'flower',
    targetColorId: 'pink',
    instructionEn: 'Color the flower pink.',
    hintAr: 'اختر اللون الوردي ولوّن بتلات الزهرة.',
    hintFr: 'Choisis le rose et colorie la fleur.',
  },
];

export interface PictureDescriptionScene {
  id: 'classroom' | 'park' | 'eco_city' | 'meeting_chart';
  cycles: CycleId[];
  titleEn: string;
  titleAr: string;
  titleFr: string;
  promptEn: string;
  scaffoldAr: string;
  scaffoldFr: string;
  keyWords: string[];
}

export const PICTURE_DESCRIPTION_SCENES: PictureDescriptionScene[] = [
  {
    id: 'classroom',
    cycles: ['middle', 'secondary'],
    titleEn: 'In the Classroom',
    titleAr: 'في القسم الدراسي',
    titleFr: 'Dans la classe',
    promptEn: 'Describe this classroom in 3–5 sentences. Mention objects, colors, and positions.',
    scaffoldAr: 'صف القسم في 3 إلى 5 جمل بالإنجليزية مستعملاً (There is / There are) وأسماء الأدوات.',
    scaffoldFr: 'Décris cette salle de classe en 3 à 5 phrases en anglais (There is / There are).',
    keyWords: ['whiteboard', 'desk', 'clock', 'window', 'book'],
  },
  {
    id: 'park',
    cycles: ['middle', 'secondary'],
    titleEn: 'Sunny Garden Park',
    titleAr: 'حديقة مشمسة',
    titleFr: 'Parc ensoleillé',
    promptEn: 'Write a short paragraph describing the weather, nature, and atmosphere in this park.',
    scaffoldAr: 'اكتب فقرة قصيرة تصف فيها الطقس والأشجار والأزهار في هذه الحديقة.',
    scaffoldFr: 'Rédige un court paragraphe décrivant la météo et la nature dans ce parc.',
    keyWords: ['sun', 'trees', 'bench', 'flowers', 'peaceful'],
  },
  {
    id: 'eco_city',
    cycles: ['secondary', 'middle'],
    titleEn: 'Clean Energy & Green Town',
    titleAr: 'المدينة الخضراء والطاقة النظيفة',
    titleFr: 'Ville verte et énergie propre',
    promptEn: 'Analyze this scene: explain how renewable energy supports a sustainable environment.',
    scaffoldAr: 'حلّل المشهد بالإنجليزية: اشرح كيف تساهم الطاقة المتجددة في حماية البيئة.',
    scaffoldFr: 'Analyse cette scène : explique comment l’énergie renouvelable protège l’environnement.',
    keyWords: ['solar panels', 'wind turbine', 'sustainable', 'clean', 'protect'],
  },
  {
    id: 'meeting_chart',
    cycles: ['professional', 'secondary'],
    titleEn: 'Quarterly Team Presentation',
    titleAr: 'عرض نتائج الفريق الفصلية',
    titleFr: 'Présentation trimestrielle',
    promptEn: 'Write a concise 3–4 sentence executive summary describing the chart trend and meeting focus.',
    scaffoldAr: 'اكتب ملخصاً مهنياً من 3–4 جمل يصف منحنى النمو واجتماع العمل.',
    scaffoldFr: 'Rédige un résumé professionnel de 3–4 phrases sur la tendance du graphique.',
    keyWords: ['growth', 'quarterly', 'presentation', 'target', 'increase'],
  },
];

export function renderBlankCanvas(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

export function renderGuidedTemplate(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  templateId: GuidedColorChallenge['id']
) {
  renderBlankCanvas(ctx, width, height);
  ctx.save();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const cx = width / 2;
  const cy = height / 2;

  if (templateId === 'apple') {
    // Apple body
    ctx.beginPath();
    ctx.moveTo(cx, cy - 55);
    ctx.bezierCurveTo(cx + 85, cy - 90, cx + 115, cy + 10, cx + 55, cy + 88);
    ctx.bezierCurveTo(cx + 25, cy + 112, cx + 5, cy + 95, cx, cy + 92);
    ctx.bezierCurveTo(cx - 5, cy + 95, cx - 25, cy + 112, cx - 55, cy + 88);
    ctx.bezierCurveTo(cx - 115, cy + 10, cx - 85, cy - 90, cx, cy - 55);
    ctx.closePath();
    ctx.stroke();

    // Stem
    ctx.beginPath();
    ctx.moveTo(cx, cy - 55);
    ctx.quadraticCurveTo(cx + 6, cy - 95, cx + 18, cy - 108);
    ctx.stroke();

    // Leaf
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy - 75);
    ctx.quadraticCurveTo(cx + 62, cy - 110, cx + 70, cy - 68);
    ctx.quadraticCurveTo(cx + 42, cy - 48, cx + 8, cy - 75);
    ctx.closePath();
    ctx.stroke();
  } else if (templateId === 'sun') {
    const r = 68;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.stroke();

    // Sun rays (8 triangles / rays)
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const a1 = angle - 0.16;
      const a2 = angle + 0.16;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a1) * (r + 14), cy + Math.sin(a1) * (r + 14));
      ctx.lineTo(cx + Math.cos(angle) * (r + 54), cy + Math.sin(angle) * (r + 54));
      ctx.lineTo(cx + Math.cos(a2) * (r + 14), cy + Math.sin(a2) * (r + 14));
      ctx.closePath();
      ctx.stroke();
    }

    // Friendly smile inside
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 12, 5, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 12, 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy + 6, 26, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (templateId === 'bag') {
    // Handle
    ctx.beginPath();
    ctx.arc(cx, cy - 80, 32, Math.PI, 0);
    ctx.stroke();

    // Main bag rectangle
    ctx.beginPath();
    ctx.roundRect(cx - 86, cy - 80, 172, 180, 28);
    ctx.stroke();

    // Flap line
    ctx.beginPath();
    ctx.moveTo(cx - 86, cy - 12);
    ctx.quadraticCurveTo(cx, cy + 20, cx + 86, cy - 12);
    ctx.stroke();

    // Front pocket
    ctx.beginPath();
    ctx.roundRect(cx - 52, cy + 28, 104, 52, 12);
    ctx.stroke();
  } else if (templateId === 'tree') {
    // Trunk
    ctx.beginPath();
    ctx.rect(cx - 26, cy + 20, 52, 100);
    ctx.stroke();

    // Fluffy crown (closed path so flood fill fills the entire crown)
    ctx.beginPath();
    ctx.moveTo(cx - 60, cy + 24);
    ctx.bezierCurveTo(cx - 125, cy + 16, cx - 120, cy - 58, cx - 64, cy - 68);
    ctx.bezierCurveTo(cx - 52, cy - 128, cx + 52, cy - 128, cx + 64, cy - 68);
    ctx.bezierCurveTo(cx + 120, cy - 58, cx + 125, cy + 16, cx + 60, cy + 24);
    ctx.closePath();
    ctx.stroke();
  } else if (templateId === 'cat') {
    // Ears
    ctx.beginPath();
    ctx.moveTo(cx - 58, cy - 48);
    ctx.lineTo(cx - 72, cy - 115);
    ctx.lineTo(cx - 18, cy - 75);
    ctx.closePath();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 58, cy - 48);
    ctx.lineTo(cx + 72, cy - 115);
    ctx.lineTo(cx + 18, cy - 75);
    ctx.closePath();
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 68, 0, Math.PI * 2);
    ctx.closePath();
    ctx.stroke();

    // Body
    ctx.beginPath();
    ctx.ellipse(cx, cy + 78, 56, 46, 0, 0, Math.PI * 2);
    ctx.closePath();
    ctx.stroke();

    // Eyes & nose
    ctx.beginPath();
    ctx.arc(cx - 24, cy - 32, 6, 0, Math.PI * 2);
    ctx.arc(cx + 24, cy - 32, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 12);
    ctx.lineTo(cx + 8, cy - 12);
    ctx.lineTo(cx, cy - 2);
    ctx.closePath();
    ctx.stroke();
  } else if (templateId === 'flower') {
    // Stem & leaf
    ctx.beginPath();
    ctx.rect(cx - 8, cy + 32, 16, 94);
    ctx.stroke();

    // 6 petals around center
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const px = cx + Math.cos(angle) * 58;
      const py = cy - 28 + Math.sin(angle) * 58;
      ctx.beginPath();
      ctx.arc(px, py, 34, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Center circle on top
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy - 28, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function renderScenePrompt(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sceneId: PictureDescriptionScene['id']
) {
  renderBlankCanvas(ctx, width, height);
  ctx.save();
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (sceneId === 'classroom') {
    // Classroom wall & floor
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height * 0.72);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    // Whiteboard
    ctx.fillStyle = '#ecfdf5';
    ctx.strokeStyle = '#1e293b';
    ctx.fillRect(width * 0.22, height * 0.14, width * 0.46, height * 0.34);
    ctx.strokeRect(width * 0.22, height * 0.14, width * 0.46, height * 0.34);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('ABC · English', width * 0.34, height * 0.32);

    // Wall clock
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(width * 0.11, height * 0.22, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(width * 0.11, height * 0.22);
    ctx.lineTo(width * 0.11, height * 0.16);
    ctx.moveTo(width * 0.11, height * 0.22);
    ctx.lineTo(width * 0.15, height * 0.22);
    ctx.stroke();

    // Window
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(width * 0.74, height * 0.15, width * 0.18, height * 0.32);
    ctx.strokeRect(width * 0.74, height * 0.15, width * 0.18, height * 0.32);

    // Desk & Book
    ctx.fillStyle = '#d97706';
    ctx.fillRect(width * 0.28, height * 0.62, width * 0.42, height * 0.18);
    ctx.strokeRect(width * 0.28, height * 0.62, width * 0.42, height * 0.18);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(width * 0.41, height * 0.54, 64, 24);
    ctx.strokeRect(width * 0.41, height * 0.54, 64, 24);
  } else if (sceneId === 'park') {
    // Sky & grass
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(0, 0, width, height * 0.64);
    ctx.fillStyle = '#dcfce7';
    ctx.fillRect(0, height * 0.64, width, height * 0.36);

    // Sun
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#ca8a04';
    ctx.beginPath();
    ctx.arc(width * 0.82, height * 0.2, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tree
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = '#1e293b';
    ctx.fillRect(width * 0.16, height * 0.44, 30, 88);
    ctx.strokeRect(width * 0.16, height * 0.44, 30, 88);
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(width * 0.19, height * 0.38, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bench
    ctx.fillStyle = '#b45309';
    ctx.fillRect(width * 0.46, height * 0.64, 150, 20);
    ctx.strokeRect(width * 0.46, height * 0.64, 150, 20);
    ctx.fillRect(width * 0.49, height * 0.72, 12, 34);
    ctx.fillRect(width * 0.71, height * 0.72, 12, 34);

    // Flowers
    const flowerXs = [width * 0.32, width * 0.4, width * 0.84];
    for (const fx of flowerXs) {
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(fx, height * 0.8, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (sceneId === 'eco_city') {
    ctx.fillStyle = '#ecfeff';
    ctx.fillRect(0, 0, width, height * 0.68);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(0, height * 0.68, width, height * 0.32);

    // Wind turbine
    ctx.strokeStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(width * 0.24, height * 0.72);
    ctx.lineTo(width * 0.24, height * 0.26);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - 0.4;
      ctx.beginPath();
      ctx.moveTo(width * 0.24, height * 0.26);
      ctx.lineTo(width * 0.24 + Math.cos(a) * 52, height * 0.26 + Math.sin(a) * 52);
      ctx.stroke();
    }

    // Eco house with solar panel roof
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(width * 0.52, height * 0.46, 156, 86);
    ctx.strokeRect(width * 0.52, height * 0.46, 156, 86);
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.moveTo(width * 0.49, height * 0.46);
    ctx.lineTo(width * 0.68, height * 0.26);
    ctx.lineTo(width * 0.87, height * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Quarterly growth chart scene
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#334155';
    ctx.strokeRect(width * 0.14, height * 0.14, width * 0.72, height * 0.72);

    // Bars Q1..Q4
    const bars = [
      { label: 'Q1', h: 55, color: '#94a3b8' },
      { label: 'Q2', h: 88, color: '#60a5fa' },
      { label: 'Q3', h: 118, color: '#3b82f6' },
      { label: 'Q4', h: 158, color: '#10b981' },
    ];
    bars.forEach((b, idx) => {
      const bx = width * 0.22 + idx * 78;
      const by = height * 0.76 - b.h;
      ctx.fillStyle = b.color;
      ctx.fillRect(bx, by, 48, b.h);
      ctx.strokeRect(bx, by, 48, b.h);
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(b.label, bx + 13, height * 0.82);
    });
  }

  ctx.restore();
}

export function floodFillCanvas(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  fillHex: string
): boolean {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);
  if (x0 < 0 || x0 >= width || y0 < 0 || y0 >= height) return false;

  const targetSwatch = DRAW_COLOR_PALETTE.find((c) => c.hex.toLowerCase() === fillHex.toLowerCase());
  const [fillR, fillG, fillB] = targetSwatch ? targetSwatch.rgb : hexToRgbTuple(fillHex);

  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const startIdx = (y0 * width + x0) * 4;
  const startR = data[startIdx];
  const startG = data[startIdx + 1];
  const startB = data[startIdx + 2];

  // Do not flood-fill dark outlines or identical colors
  if (startR < 55 && startG < 55 && startB < 55) return false;
  if (Math.abs(startR - fillR) < 12 && Math.abs(startG - fillG) < 12 && Math.abs(startB - fillB) < 12) {
    return false;
  }

  const tolerance = 48;
  const visited = new Uint8Array(width * height);
  const stack = new Int32Array(width * height);
  let stackPtr = 0;
  stack[stackPtr++] = y0 * width + x0;

  while (stackPtr > 0) {
    const pos = stack[--stackPtr];
    if (visited[pos]) continue;
    visited[pos] = 1;

    const idx = pos * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    if (
      Math.abs(r - startR) > tolerance ||
      Math.abs(g - startG) > tolerance ||
      Math.abs(b - startB) > tolerance
    ) {
      continue;
    }

    data[idx] = fillR;
    data[idx + 1] = fillG;
    data[idx + 2] = fillB;
    data[idx + 3] = 255;

    const x = pos % width;
    const y = (pos - x) / width;

    if (x > 0 && !visited[pos - 1]) stack[stackPtr++] = pos - 1;
    if (x < width - 1 && !visited[pos + 1]) stack[stackPtr++] = pos + 1;
    if (y > 0 && !visited[pos - width]) stack[stackPtr++] = pos - width;
    if (y < height - 1 && !visited[pos + width]) stack[stackPtr++] = pos + width;
  }

  ctx.putImageData(imgData, 0, 0);
  return true;
}

export function checkTargetColorPresence(
  ctx: CanvasRenderingContext2D,
  targetColorId: string
): { passed: boolean; matchPercent: number } {
  const swatch = DRAW_COLOR_PALETTE.find((c) => c.id === targetColorId);
  if (!swatch) return { passed: false, matchPercent: 0 };

  const [tr, tg, tb] = swatch.rgb;
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const data = ctx.getImageData(0, 0, width, height).data;

  let matchingPixels = 0;
  let coloredPixels = 0;

  // Sample every 4th pixel for crisp speed
  for (let i = 0; i < data.length; i += 16) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const isWhite = r > 235 && g > 235 && b > 235;
    const isDarkOutline = r < 60 && g < 60 && b < 60;
    if (isWhite || isDarkOutline) continue;

    coloredPixels++;
    const dist = Math.abs(r - tr) + Math.abs(g - tg) + Math.abs(b - tb);
    if (dist < 130) {
      matchingPixels++;
    }
  }

  if (coloredPixels < 30) return { passed: false, matchPercent: 0 };
  const ratio = matchingPixels / coloredPixels;
  return {
    passed: matchingPixels >= 45 && ratio >= 0.45,
    matchPercent: Math.round(ratio * 100),
  };
}
