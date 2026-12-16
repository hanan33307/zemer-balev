import { DEFAULT_DESIGN } from "@/lib/design";
import type { Design } from "@/lib/design";
import { formatDay, timeText, venueText } from "@/lib/events";
import type { ShowEvent } from "@/lib/events";
import { photoUrl } from "@/lib/gallery";
import { HEX } from "@/lib/series";
import { SITE } from "@/lib/site";

const WIDTH = 1080;
const HEIGHT = 1350;
const CYAN = "#22d3ee";
const LIGHT = "#f1f5f9";
const SOFT = "#cbd5e1";

interface Block {
  text: string;
  size: number;
  weight: number;
  color: string;
  maxLines: number;
  gap: number;
}

export function shareText(
  event: ShowEvent,
  siteUrl: string,
  design: Design = DEFAULT_DESIGN,
): string {
  const t = design.texts;
  const venue = venueText(event);
  const lines = [
    (event.notice ?? "").length > 0 ? `⚠️ *${event.notice ?? ""}*` : "",
    "",
    event.kicker.length > 0 ? `🎶 ${event.kicker}` : "",
    event.kicker.length > 0 ? `*${event.title}*` : `🎶 *${event.title}*`,
    event.description,
    event.lineup.length > 0 ? `👥 ${event.lineup.join(" · ")}` : "",
    "",
    `📅 ${formatDay(event)}`,
    `🕗 ${timeText(event)}`,
    venue.length > 0 ? `📍 ${venue}` : "",
    event.price.length > 0 ? `🎟 ${t["event.entry"]} ${event.price}` : "",
    event.note,
    "",
    `${t["share.invite"]}: ${siteUrl}`,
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

function wrap(
  context: CanvasRenderingContext2D,
  text: string,
  maxLines: number,
  width: number,
): Array<string> {
  const lines: Array<string> = [];
  let current = "";
  for (const word of text.split(/\s+/u)) {
    const candidate = current.length > 0 ? `${current} ${word}` : word;
    if (current.length > 0 && context.measureText(candidate).width > width) {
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

// The colour as rgba(), for the soft glows and lines drawn in it.
function tint(hex: string, alpha: number): string {
  const [red, green, blue] = [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  return `rgba(${String(red)}, ${String(green)}, ${String(blue)}, ${String(alpha)})`;
}

function accentOf(event: ShowEvent): string {
  return event.accent !== undefined && HEX.test(event.accent) ? event.accent : CYAN;
}

function drawBackdrop(context: CanvasRenderingContext2D, accent: string): void {
  context.fillStyle = "#0b1118";
  context.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = context.createRadialGradient(WIDTH / 2, 0, 0, WIDTH / 2, 0, 800);
  glow.addColorStop(0, tint(accent, 0.28));
  glow.addColorStop(1, tint(accent, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  context.fillStyle = tint(accent, 0.06);
  for (let x = 0; x < WIDTH; x += 90) {
    context.fillRect(x, 0, 1, HEIGHT);
  }

  context.strokeStyle = tint(accent, 0.45);
  context.lineWidth = 3;
  context.strokeRect(30, 30, WIDTH - 60, HEIGHT - 60);

  // Equalizer bars along the bottom, like on the site.
  context.fillStyle = "rgba(139, 124, 246, 0.45)";
  for (let index = 0; index < 52; index += 1) {
    const height = 25 + Math.abs(Math.sin(index * 1.7)) * 85;
    context.fillRect(48 + index * 19, HEIGHT - 34 - height, 8, height);
  }
}

interface Laid {
  block: Block;
  lines: Array<string>;
}

const BOX_PAD = 22;
const BOX_GAP = 24;
const BOTTOM = HEIGHT - 252;

function block(
  text: string,
  size: number,
  weight: number,
  color: string,
  maxLines: number,
  gap: number,
): Block {
  return { text, size, weight, color, maxLines, gap };
}

function applyFont(context: CanvasRenderingContext2D, item: Block): void {
  context.font = `${String(item.weight)} ${String(item.size)}px "Rubik", "Heebo", sans-serif`;
}

function layOut(
  context: CanvasRenderingContext2D,
  blocks: Array<Block>,
  width: number,
): Array<Laid> {
  return blocks.flatMap((item) => {
    if (item.text.length === 0 || item.maxLines <= 0) {
      return [];
    }
    applyFont(context, item);
    return [{ block: item, lines: wrap(context, item.text, item.maxLines, width) }];
  });
}

function heightOf(items: Array<Laid>): number {
  return items.reduce(
    (sum, item) => sum + item.lines.length * item.block.size * 1.3 + item.block.gap,
    0,
  );
}

// Draws from the given height down and returns where the next thing starts.
function paint(context: CanvasRenderingContext2D, items: Array<Laid>, top: number): number {
  let y = top;
  for (const item of items) {
    applyFont(context, item.block);
    context.fillStyle = item.block.color;
    for (const line of item.lines) {
      context.fillText(line, WIDTH / 2, y);
      y += item.block.size * 1.3;
    }
    y += item.block.gap;
  }
  return y;
}

// The whole description, in the largest letters that let it all fit in the room that is
// left. Only a text too long even for small letters is cut short.
const DESCRIPTION_SIZES = [34, 31, 28, 25, 22];

function layOutDescription(
  context: CanvasRenderingContext2D,
  text: string,
  room: number,
  width: number,
): Array<Laid> {
  let laid: Array<Laid> = [];
  for (const size of DESCRIPTION_SIZES) {
    const fits = Math.max(0, Math.floor((room - 16) / (size * 1.3)));
    const whole = layOut(context, [block(text, size, 400, SOFT, 99, 16)], width);
    if ((whole[0]?.lines.length ?? 0) <= fits) {
      return whole;
    }
    laid = layOut(context, [block(text, size, 400, SOFT, fits, 16)], width);
  }
  return laid;
}

// Letters grow by the largest of these that still lets everything fit, so a short
// invitation fills the picture just like a long one.
const SCALES = [1.6, 1.5, 1.4, 1.3, 1.2, 1.1, 1];

interface Parts {
  head: Array<Laid>;
  title: Array<Laid>;
  facts: Array<Laid>;
  note: Array<Laid>;
  box: number;
}

function compose(
  context: CanvasRenderingContext2D,
  event: ShowEvent,
  entry: string,
  scale: number,
): Parts {
  const wide = WIDTH - 180;
  const sized = (
    text: string,
    size: number,
    weight: number,
    color: string,
    maxLines: number,
    gap: number,
  ): Block => block(text, Math.round(size * scale), weight, color, maxLines, gap);
  const price = event.price.length > 0 ? `${entry} ${event.price}` : "";
  const facts = layOut(
    context,
    [
      sized(formatDay(event), 40, 700, LIGHT, 2, 2),
      sized(timeText(event), 33, 500, SOFT, 2, 2),
      sized(venueText(event), 33, 500, SOFT, 2, 2),
      sized(price, 33, 500, SOFT, 2, 2),
    ],
    WIDTH - 280,
  );
  return {
    head: layOut(
      context,
      [
        sized(event.kicker, 40, 700, accentOf(event), 2, 4),
        sized(event.lineup.join(" · "), 30, 500, SOFT, 2, 4),
      ],
      wide,
    ),
    title: layOut(context, [sized(event.title, 66, 800, LIGHT, 3, 10)], wide),
    facts,
    note: layOut(context, [sized(event.note, 28, 400, "#94a3b8", 3, 0)], wide),
    box: heightOf(facts) + BOX_PAD * 2 - 6,
  };
}

// How many lines the headings and the when-and-where take.
function lineCount({ head, title, facts }: Parts): number {
  return [...head, ...title, ...facts].reduce((sum, item) => sum + item.lines.length, 0);
}

// A short opening, the main title, the description, and the when and where inside a frame.
function drawEvent(
  context: CanvasRenderingContext2D,
  event: ShowEvent,
  entry: string,
  top: number,
): void {
  const wide = WIDTH - 180;
  const space = BOTTOM - top;
  const fixed = (parts: Parts): number =>
    12 + heightOf(parts.head) + heightOf(parts.title) + parts.box + BOX_GAP + heightOf(parts.note);

  let parts = compose(context, event, entry, 1);
  // Growing must not push a heading or the date onto an extra line.
  const normalLines = lineCount(parts);
  let description: Array<Laid> | null = null;
  for (const scale of SCALES) {
    const tried = compose(context, event, entry, scale);
    const size = Math.round(34 * scale);
    const whole = layOut(context, [block(event.description, size, 400, SOFT, 99, 16)], wide);
    if (lineCount(tried) <= normalLines && fixed(tried) + heightOf(whole) <= space) {
      parts = tried;
      description = whole;
      break;
    }
  }
  // Too much text even at the normal size: only then do the description's letters shrink.
  description ??= layOutDescription(context, event.description, space - fixed(parts), wide);

  const { head, title, facts, note, box } = parts;
  // Whatever room is still free is shared out between the parts.
  const air = Math.max(0, space - fixed(parts) - heightOf(description)) / 5;

  let y = paint(context, head, top + air);
  y = paint(context, title, head.length > 0 ? y + 12 : y);
  y = paint(context, description, y + air) + air;
  context.fillStyle = tint(accentOf(event), 0.09);
  context.fillRect(110, y, WIDTH - 220, box);
  context.strokeStyle = tint(accentOf(event), 0.6);
  context.lineWidth = 3;
  context.strokeRect(110, y, WIDTH - 220, box);
  paint(context, facts, y + BOX_PAD);
  paint(context, note, y + box + BOX_GAP + air);
}

export async function drawEventImage(
  event: ShowEvent,
  design: Design = DEFAULT_DESIGN,
): Promise<Blob | null> {
  const t = design.texts;
  const canvas = globalThis.document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext("2d");
  if (context === null) {
    return null;
  }
  const accent = accentOf(event);
  const emblem = event.emblem ?? "";
  // A project's own picture stands in for the site logo on its invitations.
  const [logo] = await Promise.all([
    loadImage(
      emblem.length > 0 ? photoUrl(emblem) : design.logo === "" ? "/brand-partial.png" : design.logo,
    ),
    globalThis.document.fonts.load('800 76px "Rubik"', event.title).catch(() => null),
    globalThis.document.fonts.load('500 36px "Heebo"', event.title).catch(() => null),
  ]);

  drawBackdrop(context, accent);
  context.direction = "rtl";
  context.textAlign = "center";
  context.textBaseline = "top";

  let y = 58;
  if (logo !== null) {
    const height = 180;
    const width = (logo.width / logo.height) * height;
    context.drawImage(logo, (WIDTH - width) / 2, y, width, height);
    y += height + 16;
  }
  context.fillStyle = accent;
  context.fillRect(WIDTH / 2 - 130, y, 260, 4);
  y += 28;

  drawEvent(context, event, t["event.entry"], y);

  context.fillStyle = accent;
  context.fillRect(140, HEIGHT - 238, WIDTH - 280, 104);
  context.fillStyle = "#04222a";
  context.font = '700 32px "Rubik", sans-serif';
  context.fillText(
    `${t["share.invite"]} - ${t["brand.name"]}`,
    WIDTH / 2,
    HEIGHT - 227,
    WIDTH - 320,
  );
  context.direction = "ltr";
  context.fillText(SITE.url.replace("https://", ""), WIDTH / 2, HEIGHT - 181, WIDTH - 320);

  return new Promise((resolve) => {
    canvas.toBlob(resolve, "image/png");
  });
}
