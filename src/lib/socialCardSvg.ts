export type SocialCardPreview = {
  dataUrl: string;
};

export type SocialCardSvgInput = {
  eyebrow: string;
  title: string;
  description: string;
  documentType: string;
  detail: string;
  logoDataUrl: string;
  preview?: SocialCardPreview;
  illustration: "document" | "calendar";
};

const WIDTH = 1200;
const HEIGHT = 630;

export function escapeSocialXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function wrapSocialText(
  value: string,
  maxCharacters: number,
  maxLines: number,
) {
  const words = value.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharacters) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  if (lines.length <= maxLines) return lines;
  const visible = lines.slice(0, maxLines);
  const last = visible[maxLines - 1] ?? "";
  visible[maxLines - 1] =
    `${last.slice(0, Math.max(1, maxCharacters - 1)).trimEnd()}…`;
  return visible;
}

function textLines(
  lines: string[],
  x: number,
  y: number,
  size: number,
  color: string,
  weight = 400,
  lineHeight = size * 1.2,
) {
  return lines
    .map(
      (line, index) =>
        `<text x="${x}" y="${y + index * lineHeight}" font-family="DejaVu Sans" font-size="${size}" font-weight="${weight}" fill="${color}">${escapeSocialXml(line)}</text>`,
    )
    .join("");
}

function documentIllustration() {
  return `
    <rect x="852" y="128" width="246" height="334" rx="18" fill="#FFFFFF" stroke="#C9D8F2" stroke-width="3"/>
    <rect x="852" y="128" width="246" height="66" rx="18" fill="#E6EFFF"/>
    <rect x="852" y="176" width="246" height="18" fill="#E6EFFF"/>
    <rect x="880" y="151" width="116" height="12" rx="6" fill="#2F66D0"/>
    <rect x="880" y="224" width="188" height="10" rx="5" fill="#C4D4ED"/>
    <rect x="880" y="250" width="164" height="10" rx="5" fill="#C4D4ED"/>
    <rect x="880" y="298" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#2F66D0" stroke-width="3"/>
    <rect x="914" y="302" width="142" height="10" rx="5" fill="#D7E3F5"/>
    <rect x="880" y="342" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#2F66D0" stroke-width="3"/>
    <rect x="914" y="346" width="126" height="10" rx="5" fill="#D7E3F5"/>
    <rect x="880" y="386" width="18" height="18" rx="4" fill="#FFFFFF" stroke="#2F66D0" stroke-width="3"/>
    <rect x="914" y="390" width="150" height="10" rx="5" fill="#D7E3F5"/>
  `;
}

function calendarIllustration() {
  const cells = Array.from({ length: 21 }, (_, index) => {
    const column = index % 7;
    const row = Math.floor(index / 7);
    const x = 842 + column * 36;
    const y = 244 + row * 42;
    const fill = index === 9 ? "#2F66D0" : index === 16 ? "#E8F2FF" : "#FFFFFF";
    return `<rect x="${x}" y="${y}" width="28" height="30" rx="5" fill="${fill}" stroke="#C9D8F2"/>`;
  }).join("");
  return `
    <rect x="812" y="128" width="326" height="334" rx="20" fill="#FFFFFF" stroke="#C9D8F2" stroke-width="3"/>
    <rect x="812" y="128" width="326" height="82" rx="20" fill="#2F66D0"/>
    <rect x="812" y="184" width="326" height="26" fill="#2F66D0"/>
    <rect x="842" y="156" width="150" height="14" rx="7" fill="#FFFFFF" opacity="0.95"/>
    <rect x="842" y="184" width="96" height="10" rx="5" fill="#BBD2FA"/>
    ${cells}
  `;
}

export function buildSocialCardSvg(input: SocialCardSvgInput) {
  const titleLines = wrapSocialText(input.title, 24, 3);
  const descriptionLines = wrapSocialText(input.description, 43, 2);
  const descriptionY = 192 + titleLines.length * 58 + 24;
  const typeWidth = Math.min(
    340,
    Math.max(150, input.documentType.length * 11 + 44),
  );
  const preview = input.preview
    ? `<image href="${escapeSocialXml(input.preview.dataUrl)}" x="810" y="100" width="330" height="420" preserveAspectRatio="xMidYMin slice" clip-path="url(#preview-clip)"/>`
    : input.illustration === "calendar"
      ? calendarIllustration()
      : documentIllustration();

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFFFFF"/>
        <stop offset="100%" stop-color="#EEF4FF"/>
      </linearGradient>
      <clipPath id="preview-clip"><rect x="810" y="100" width="330" height="420" rx="18"/></clipPath>
    </defs>
    <rect width="1200" height="630" fill="url(#background)"/>
    <rect width="1200" height="12" fill="#2F66D0"/>
    <circle cx="1110" cy="40" r="210" fill="#E2EDFF" opacity="0.72"/>
    <circle cx="1160" cy="570" r="150" fill="#E7F0FF" opacity="0.8"/>
    <image href="${escapeSocialXml(input.logoDataUrl)}" x="48" y="38" width="250" height="51" preserveAspectRatio="xMidYMid meet"/>
    <text x="48" y="132" font-family="DejaVu Sans" font-size="17" font-weight="700" letter-spacing="2.2" fill="#2F66D0">${escapeSocialXml(input.eyebrow.toUpperCase())}</text>
    ${textLines(titleLines, 48, 204, 52, "#102D52", 700, 58)}
    ${textLines(descriptionLines, 48, descriptionY, 22, "#40516A", 400, 32)}
    <rect x="48" y="458" width="${typeWidth}" height="44" rx="22" fill="#E2EDFF"/>
    <text x="70" y="487" font-family="DejaVu Sans" font-size="21" font-weight="700" fill="#1F5ABB">${escapeSocialXml(input.documentType)}</text>
    <text x="48" y="536" font-family="DejaVu Sans" font-size="20" fill="#51637F">${escapeSocialXml(input.detail)}</text>
    <rect x="780" y="80" width="380" height="460" rx="24" fill="#FFFFFF" stroke="#D3E0F3" stroke-width="2"/>
    ${preview}
    <rect x="48" y="566" width="1104" height="1" fill="#D3E0F3"/>
    <text x="48" y="600" font-family="DejaVu Sans" font-size="20" font-weight="700" fill="#102D52">sernetindia.com</text>
    <text x="1152" y="600" text-anchor="end" font-family="DejaVu Sans" font-size="18" fill="#51637F">SERNET Financial Services</text>
  </svg>`;
}
