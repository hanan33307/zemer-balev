import { formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { SITE } from "@/lib/site";

const WIDTH = 1080;
const HEIGHT = 1350;
const CYAN = "#22d3ee";
const LIGHT = "#f1f5f9";
const SOFT = "#cbd5e1";
// Leads straight into the event's title, both in the picture and in the pasted text.
const INVITATION = `${SITE.name} מזמינים אתכם ל -`;

interface Block {
  text: string;
  size: number;
  weight: number;
  color: string;
  maxLines: number;
  gap: number;
}

export function shareText(event: ShowEvent, siteUrl: string): string {
  const venue = venueText(event);
  const lines = [
    `🎶 ${INVITATION}`,
    `*${event.title}*`,
    event.kicker,
    event.description,
    event.lineup.length > 0 ? `👥 ${event.lineup.join(" · ")}` : "",
    "",
    `📅 ${formatDay(event)}`,
    `🕗 ${timeText(event)}`,
    venue.length > 0 ? `📍 ${venue}` : "",
    event.price.length > 0 ? `🎟 כניסה ${event.price}` : "",
    event.note,
    "",
    `לכל הפרטים: ${siteUrl}`,
  ];
  // Drop empty details but keep single blank lines between the groups.
  const kept: Array<string> = [];
  let previous = "-";
  for (const line of lines) {
    if (line.length > 0 || previous.length > 0) {
      kept.push(line);
      previous = line;
    }
  }
  return kept.join("\n");
}

function wrap(context: CanvasRenderingContext2D, text: string, maxLines: number): Array<string> {
  const lines: Array<string> = [];
  let current = "";
  for (const word of text.split(/\s+/u)) {
    const candidate = current.length > 0 ? `${current} ${word}` : word;
    if (current.length > 0 && context.measureText(candidate).width > WIDTH - 180) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current.length > 0) {
    lines.push(current);
  }
  if (lines.length > maxLines) {
    const shown = lines.slice(0, maxLines);
    shown[maxLines - 1] = `${shown[maxLines - 1] ?? ""}…`;
    return shown;
  }
  return lines;
}

function loadImage(source: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.addEventListener("load", () => {
      resolve(image);
    });
    image.addEventListener("error", () => {
      resolve(null);
    });
    image.src = source;
  });
}

function drawBackdrop(context: CanvasRenderingContext2D): void {
  context.fillStyle = "#0b1118";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = context.createRadialGradient(WIDTH / 2, 0, 0, WIDTH / 2, 0, 800);
  glow.addColorStop(0, "rgba(34, 211, 238, 0.28)");
  glow.addColorStop(1, "rgba(34, 211, 238, 0)");
  context.fillStyle = glow;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = "rgba(34, 211, 238, 0.06)";
  for (let x = 0; x < WIDTH; x += 90) {
    context.fillRect(x, 0, 1, HEIGHT);
  }

  context.strokeStyle = "rgba(34, 211, 238, 0.45)";
  context.lineWidth = 3;
  context.strokeRect(30, 30, WIDTH - 60, HEIGHT - 60);

  // Equalizer bars along the bottom, like on the site.
  context.fillStyle = "rgba(139, 124, 246, 0.45)";
  for (let index = 0; index < 52; index += 1) {
    const height = 25 + Math.abs(Math.sin(index * 1.7)) * 85;
    context.fillRect(48 + index * 19, HEIGHT - 34 - height, 8, height);
  }
}

function eventBlocks(event: ShowEvent): Array<Block> {
  const venue = venueText(event);
  const all: Array<Block> = [
    { text: event.title, size: 76, weight: 800, color: LIGHT, maxLines: 3, gap: 8 },
    { text: event.kicker, size: 34, weight: 500, color: CYAN, maxLines: 2, gap: 8 },
    { text: event.lineup.join(" · "), size: 36, weight: 700, color: CYAN, maxLines: 2, gap: 20 },
    { text: event.description, size: 34, weight: 400, color: SOFT, maxLines: 4, gap: 34 },
    { text: formatDay(event), size: 44, weight: 700, color: LIGHT, maxLines: 2, gap: 8 },
    { text: timeText(event), size: 36, weight: 500, color: SOFT, maxLines: 2, gap: 8 },
    { text: venue, size: 36, weight: 500, color: SOFT, maxLines: 2, gap: 8 },
    {
      text: event.price.length > 0 ? `כניסה ${event.price}` : "",
      size: 36,
      weight: 500,
      color: SOFT,
      maxLines: 1,
      gap: 8,
    },
    { text: event.note, size: 28, weight: 400, color: "#94a3b8", maxLines: 2, gap: 8 },
  ];
  return all.filter((block) => block.text.length > 0);
}

export async function drawEventImage(event: ShowEvent): Promise<Blob | null> {
  const canvas = globalThis.document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (context === null) {
    return null;
  }
  const [logo] = await Promise.all([
    loadImage("/brand-partial.png"),
    globalThis.document.fonts.load('800 76px "Rubik"', event.title).catch(() => null),
    globalThis.document.fonts.load('500 36px "Heebo"', event.title).catch(() => null),
  ]);

  drawBackdrop(context);
  context.direction = "rtl";
  context.textAlign = "center";
  context.textBaseline = "top";

  let y = 70;
  if (logo !== null) {
    const height = 210;
    const width = (logo.width / logo.height) * height;
    context.drawImage(logo, (WIDTH - width) / 2, y, width, height);
    y += height + 20;
  }
  context.fillStyle = LIGHT;
  context.font = '800 46px "Rubik", sans-serif';
  context.fillText(INVITATION, WIDTH / 2, y, WIDTH - 120);
  y += 66;
  context.fillStyle = CYAN;
  context.fillRect(WIDTH / 2 - 130, y, 260, 4);
  y += 38;

  for (const block of eventBlocks(event)) {
    context.font = `${String(block.weight)} ${String(block.size)}px "Rubik", "Heebo", sans-serif`;
    context.fillStyle = block.color;
    for (const line of wrap(context, block.text, block.maxLines)) {
      // Anything that would run into the bottom bar is left out; the text message has it all.
      if (y + block.size < HEIGHT - 270) {
        context.fillText(line, WIDTH / 2, y);
        y += block.size * 1.3;
      }
    }
    y += block.gap;
  }

  context.fillStyle = CYAN;
  context.fillRect(140, HEIGHT - 260, WIDTH - 280, 112);
  context.fillStyle = "#04222a";
  context.font = '700 32px "Rubik", sans-serif';
  context.fillText(`לכל הפרטים - ${SITE.name}`, WIDTH / 2, HEIGHT - 247);
  context.direction = "ltr";
  context.fillText(SITE.url.replace("https://", ""), WIDTH / 2, HEIGHT - 197, WIDTH - 320);

  return new Promise((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
}
