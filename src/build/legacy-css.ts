import postcss, { atRule, decl as declaration, parse, rule as ruleNode } from "postcss";
import type { AtRule, Declaration, Plugin, Root, Rule } from "postcss";
import { transform } from "lightningcss";
import type { Plugin as VitePlugin } from "vite";
import { z } from "zod";

// Builds a second stylesheet for phones and browsers from before 2022, which skip the main one
// almost entirely: they ignore anything inside @layer, and do not know oklch(), color-mix(),
// :is(), :where(), @property or the translate, rotate and scale properties. The page loads it only
// when the browser has no cascade layers, so up-to-date browsers never see it.

const OLD_BROWSERS = { chrome: 83 << 16, safari: 13 << 16, firefox: 78 << 16 };

// Splits at the separator, but never inside brackets, quotes or after a backslash.
export function splitTop(text: string, separator: string): Array<string> {
  const parts: Array<string> = [];
  let depth = 0;
  let quote = "";
  let current = "";
  for (let index = 0; index < text.length; index += 1) {
    const char = text.charAt(index);
    if (char === "\\") {
      current += char + text.charAt(index + 1);
      index += 1;
    } else if (quote !== "") {
      current += char;
      if (char === quote) {
        quote = "";
      }
    } else if (char === '"' || char === "'") {
      quote = char;
      current += char;
    } else if (char === "(" || char === "[") {
      depth += 1;
      current += char;
    } else if (char === ")" || char === "]") {
      depth -= 1;
      current += char;
    } else if (depth === 0 && char === separator) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts;
}

// Where the bracket that opens at `start` closes.
function closing(text: string, start: number): number {
  let depth = 0;
  for (let index = start; index < text.length; index += 1) {
    const char = text.charAt(index);
    if (char === "\\") {
      index += 1;
    } else if (char === "(") {
      depth += 1;
    } else if (char === ")") {
      depth -= 1;
      if (depth === 0) {
        return index;
      }
    }
  }
  return -1;
}

function findCall(text: string, names: Array<string>): { at: number; name: string } | null {
  let best: { at: number; name: string } | null = null;
  for (const name of names) {
    let from = 0;
    for (;;) {
      const at = text.indexOf(`${name}(`, from);
      if (at < 0) {
        break;
      }
      if (at === 0 || text.charAt(at - 1) !== "\\") {
        if (best === null || at < best.at) {
          best = { at, name };
        }
        break;
      }
      from = at + 1;
    }
  }
  return best;
}

// The place of the last combinator outside brackets, or -1 for a single compound selector.
function lastCombinator(selector: string): number {
  let depth = 0;
  let found = -1;
  for (let index = 0; index < selector.length; index += 1) {
    const char = selector.charAt(index);
    if (char === "\\") {
      index += 1;
    } else if (char === "(" || char === "[") {
      depth += 1;
    } else if (char === ")" || char === "]") {
      depth -= 1;
    } else if (depth === 0 && /[\s>+~]/u.test(char)) {
      found = index;
    }
  }
  return found;
}

function joinCompound(outer: string, inner: string): string {
  if (inner === "*" || inner === "") {
    return outer === "" ? "*" : outer;
  }
  if (outer === "" || outer === "*") {
    return inner;
  }
  // An element name must come first in a compound selector.
  return /^[a-z]/iu.test(inner) ? inner + outer : outer + inner;
}

// Writes `a:is(b, c)` as `a b`-free lists the old browsers understand: `ab, ac`.
export function expandSelector(selector: string): Array<string> {
  const call = findCall(selector, [":is", ":where"]);
  if (call === null) {
    return [selector];
  }
  const open = call.at + call.name.length;
  const end = closing(selector, open);
  if (end < 0) {
    return [selector];
  }
  const before = selector.slice(0, call.at);
  const after = selector.slice(end + 1);
  const cut = lastCombinator(before);
  const head = before.slice(0, cut + 1);
  const compound = before.slice(cut + 1);
  const results: Array<string> = [];
  for (const raw of splitTop(selector.slice(open + 1, end), ",")) {
    for (const arg of expandSelector(raw.trim())) {
      const split = lastCombinator(arg);
      const candidate =
        split < 0
          ? head + joinCompound(compound, arg) + after
          : head + arg.slice(0, split + 1) + joinCompound(compound, arg.slice(split + 1)) + after;
      results.push(...expandSelector(candidate));
    }
  }
  return [...new Set(results)];
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

function parseColor(value: string): Rgb | null {
  const text = value.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])[0-9a-f]?$/u.exec(text);
  if (short !== null) {
    const [, r = "0", g = "0", b = "0"] = short;
    return {
      r: Number.parseInt(r + r, 16),
      g: Number.parseInt(g + g, 16),
      b: Number.parseInt(b + b, 16),
    };
  }
  const long = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})(?:[0-9a-f]{2})?$/u.exec(text);
  if (long !== null) {
    const [, r = "0", g = "0", b = "0"] = long;
    return { r: Number.parseInt(r, 16), g: Number.parseInt(g, 16), b: Number.parseInt(b, 16) };
  }
  const fn = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/u.exec(text);
  if (fn !== null) {
    const [, r = "0", g = "0", b = "0"] = fn;
    return { r: Number(r), g: Number(g), b: Number(b) };
  }
  if (text === "white") {
    return { r: 255, g: 255, b: 255 };
  }
  if (text === "black") {
    return { r: 0, g: 0, b: 0 };
  }
  return null;
}

function percent(text: string): number | null {
  const match = /^([\d.]+)%$/u.exec(text.trim());
  return match === null ? null : Number(match[1]) / 100;
}

// One side of color-mix(), as a colour with how much of it to take.
function mixPart(part: string): { color: string; amount: number | null } {
  const words = splitTop(part.trim(), " ").filter((word) => word !== "");
  const last = words.at(-1) ?? "";
  const amount = percent(last);
  return amount === null
    ? { color: words.join(" "), amount: null }
    : { color: words.slice(0, -1).join(" "), amount };
}

function rounded(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

// A colour faded towards transparent, written as rgba(); null when it cannot be worked out.
function fadedColor(color: string, amount: number): string | null {
  const variable = /^var\(\s*(--[\w-]+)\s*(?:,.*)?\)$/u.exec(color.trim());
  if (variable !== null) {
    return `rgba(var(${String(variable[1])}-rgb), ${rounded(amount)})`;
  }
  const rgb = parseColor(color);
  return rgb === null
    ? null
    : `rgba(${String(rgb.r)}, ${String(rgb.g)}, ${String(rgb.b)}, ${rounded(amount)})`;
}

export function replaceColorMix(value: string): string | null {
  const call = findCall(value, ["color-mix"]);
  if (call === null) {
    return value;
  }
  const open = call.at + call.name.length;
  const end = closing(value, open);
  if (end < 0) {
    return null;
  }
  const [, first = "", second = ""] = splitTop(value.slice(open + 1, end), ",");
  const a = mixPart(first);
  const b = mixPart(second);
  let result: string | null;
  if (b.color === "transparent") {
    result = fadedColor(a.color, a.amount ?? (b.amount === null ? 0.5 : 1 - b.amount));
  } else if (a.color === "transparent") {
    result = fadedColor(b.color, b.amount ?? (a.amount === null ? 0.5 : 1 - a.amount));
  } else {
    // Two real colours: lay the first one, see-through, over whatever is behind.
    // The second colour is almost always the page background, so this looks the same.
    result = fadedColor(a.color, a.amount ?? (b.amount === null ? 0.5 : 1 - b.amount));
  }
  if (result === null) {
    return null;
  }
  return replaceColorMix(value.slice(0, call.at) + result + value.slice(end + 1));
}

const RESET_TRANSFORM = "--lg-tx:0;--lg-ty:0;--lg-r:0deg;--lg-sx:1;--lg-sy:1";
const COMBINED =
  "translate(var(--lg-tx),var(--lg-ty)) rotate(var(--lg-r)) scale(var(--lg-sx),var(--lg-sy))";

interface TransformParts {
  tx?: string;
  ty?: string;
  r?: string;
  sx?: string;
  sy?: string;
}

const PART_KEYS: ReadonlyArray<keyof TransformParts> = ["tx", "ty", "r", "sx", "sy"];

function partsOf(property: string, value: string): TransformParts {
  const words = splitTop(value.trim(), " ").filter((word) => word !== "");
  if (value.trim() === "none") {
    return property === "scale"
      ? { sx: "1", sy: "1" }
      : property === "rotate"
        ? { r: "0deg" }
        : { tx: "0", ty: "0" };
  }
  if (property === "translate") {
    return { tx: words[0] ?? "0", ty: words[1] ?? "0" };
  }
  if (property === "scale") {
    return { sx: words[0] ?? "1", sy: words[1] ?? words[0] ?? "1" };
  }
  return { r: words.at(-1) ?? "0deg" };
}

// translate, rotate and scale as properties came in 2022; older browsers only know transform.
function lowerTransforms(rule: Rule, keyframe: boolean): void {
  const moved: Array<Declaration> = [];
  rule.each((node) => {
    if (node.type === "decl" && /^(translate|rotate|scale)$/u.test(node.prop)) {
      moved.push(node);
    }
  });
  if (moved.length === 0) {
    return;
  }
  const values = new Map<string, string>([
    ["tx", "0"],
    ["ty", "0"],
    ["r", "0deg"],
    ["sx", "1"],
    ["sy", "1"],
  ]);
  for (const decl of moved) {
    const parts = partsOf(decl.prop, decl.value);
    for (const key of PART_KEYS) {
      const value = parts[key];
      if (value !== undefined) {
        values.set(key, value);
        if (!keyframe) {
          decl.cloneBefore({ prop: `--lg-${key}`, value });
        }
      }
    }
    decl.remove();
  }
  const hasTransform = rule.some((node) => node.type === "decl" && node.prop === "transform");
  if (keyframe) {
    rule.append({
      prop: "transform",
      value: `translate(${String(values.get("tx"))},${String(values.get("ty"))}) rotate(${String(values.get("r"))}) scale(${String(values.get("sx"))},${String(values.get("sy"))})`,
    });
  } else if (!hasTransform) {
    rule.append({ prop: "transform", value: COMBINED });
  }
}

// Selectors that the old browsers reject; a list holding one of them would lose the whole rule.
const UNKNOWN =
  /:-moz-|::-moz-|::-ms-|::file-selector-button|:focus-visible|::marker|:has\(|:user-|:popover|::details-content|:open\b|::placeholder-shown/u;

// :not(:is(a, b)) is the same as :not(a):not(b), which old browsers understand.
export function flattenNot(selector: string): string {
  return selector.replaceAll(/:not(:(?:is|where)(([^()]*)))/gu, (_match, list: string) =>
    splitTop(list, ",")
      .map((item) => `:not(${item.trim()})`)
      .join(""),
  );
}

function fixSelectors(rule: Rule): void {
  const list = rule.selectors.flatMap((selector) => expandSelector(flattenNot(selector)));
  const good = list.filter((selector) => !UNKNOWN.test(selector));
  const bad = list.filter((selector) => UNKNOWN.test(selector));
  if (good.length > 0 && bad.length > 0) {
    rule.cloneAfter({ selectors: bad });
    rule.selectors = good;
  } else {
    rule.selectors = list;
  }
}

function colorCompanion(decl: Declaration): void {
  const variable = /^var\(\s*(--[\w-]+)\s*\)$/u.exec(decl.value.trim());
  if (variable !== null) {
    decl.cloneAfter({ prop: `${decl.prop}-rgb`, value: `var(${String(variable[1])}-rgb)` });
    return;
  }
  const rgb = parseColor(decl.value);
  if (rgb !== null) {
    decl.cloneAfter({
      prop: `${decl.prop}-rgb`,
      value: `${String(rgb.r)}, ${String(rgb.g)}, ${String(rgb.b)}`,
    });
  }
}

// The short logical forms (padding-inline, margin-block, inset...) came in Chrome 87.
// The long ones (padding-inline-start...) and the physical ones work everywhere.
// The site is right-to-left, so "start" is the right side.
function physical(prop: string, value: string): Array<[string, string]> | null {
  const words = splitTop(value.trim(), " ").filter((word) => word !== "");
  const first = words[0] ?? value;
  const second = words[1] ?? first;
  const box = /^(padding|margin)-(inline|block)$/u.exec(prop);
  if (box !== null) {
    const [, kind = "", axis = ""] = box;
    return axis === "inline"
      ? [
          [`${kind}-inline-start`, first],
          [`${kind}-inline-end`, second],
        ]
      : [
          [`${kind}-top`, first],
          [`${kind}-bottom`, second],
        ];
  }
  if (prop === "border-block" || prop === "border-inline") {
    return prop === "border-block"
      ? [
          ["border-top", value],
          ["border-bottom", value],
        ]
      : [
          ["border-inline-start", value],
          ["border-inline-end", value],
        ];
  }
  const border = /^border-(block|inline)-(style|width|color)$/u.exec(prop);
  if (border !== null) {
    const [, axis = "", part = ""] = border;
    return axis === "block"
      ? [
          [`border-top-${part}`, first],
          [`border-bottom-${part}`, second],
        ]
      : [
          [`border-inline-start-${part}`, first],
          [`border-inline-end-${part}`, second],
        ];
  }
  if (prop === "inset") {
    const right = words[1] ?? first;
    return [
      ["top", first],
      ["right", right],
      ["bottom", words[2] ?? first],
      ["left", words[3] ?? right],
    ];
  }
  const inset = /^inset-(block|inline)(?:-(start|end))?$/u.exec(prop);
  if (inset !== null) {
    const [, axis = "", side] = inset;
    const sides = axis === "block" ? ["top", "bottom"] : ["right", "left"];
    if (side === undefined) {
      return [
        [String(sides[0]), first],
        [String(sides[1]), second],
      ];
    }
    return [[String(side === "start" ? sides[0] : sides[1]), value]];
  }
  return null;
}

function lowerDeclarations(rule: Rule): void {
  const seen = new Set<string>();
  rule.each((node) => {
    if (node.type !== "decl") {
      return;
    }
    // A custom property keeps its first, plainest value; later ones are for new screens.
    if (node.prop.startsWith("--")) {
      if (seen.has(node.prop)) {
        node.remove();
        return;
      }
      seen.add(node.prop);
    }
    if (node.value.includes("color-mix(")) {
      const lowered = replaceColorMix(node.value);
      if (lowered === null) {
        node.remove();
        return;
      }
      node.value = lowered;
    }
    node.value = node.value.replaceAll(/(\d)[ds]vh\b/gu, "$1vh");
    const parts = physical(node.prop, node.value);
    if (parts !== null) {
      node.replaceWith(
        parts.map(([prop, value]) => declaration({ prop, value, important: node.important })),
      );
      return;
    }
    if (node.prop.startsWith("--") && !node.prop.endsWith("-rgb")) {
      colorCompanion(node);
    }
  });
}

// aspect-ratio came in 2021; a frame with content laid over it gets the old padding trick.
function aspectFallback(root: Root): void {
  const extra: Array<Rule> = [];
  root.walkDecls("aspect-ratio", (decl) => {
    const match = /^([\d.]+)\s*\/\s*([\d.]+)$/u.exec(decl.value.trim());
    const { parent } = decl;
    if (match === null || parent === undefined || parent.type !== "rule") {
      return;
    }
    const ratio = (Number(match[2]) / Number(match[1])) * 100;
    extra.push(
      ruleNode({
        selector: parent.selector,
        nodes: [
          declaration({ prop: "height", value: "0" }),
          declaration({ prop: "padding-top", value: `${rounded(ratio)}%` }),
        ],
      }),
    );
  });
  if (extra.length > 0) {
    root.append(atRule({ name: "supports", params: "not (aspect-ratio: 1 / 1)", nodes: extra }));
  }
}

// Flex gap came to Chrome in version 84. The page script marks older browsers with
// html.no-flex-gap, and these rules put the same space in as a margin instead.
function flexGapFallback(root: Root): void {
  root.walkDecls(/^(?:gap|column-gap|row-gap)$/u, (decl) => {
    const { parent } = decl;
    if (parent === undefined || parent.type !== "rule" || !/^.[^s,>+~]+$/u.test(parent.selector)) {
      return;
    }
    const words = splitTop(decl.value.trim(), " ").filter((word) => word !== "");
    const rowGap = decl.prop === "column-gap" ? null : (words[0] ?? null);
    const columnGap = decl.prop === "row-gap" ? null : (words[1] ?? words[0] ?? null);
    const added: Array<Rule> = [];
    if (columnGap !== null) {
      added.push(
        ruleNode({
          selector: `html.no-flex-gap ${parent.selector}:not(.grid):not(.inline-grid):not(.flex-col)>*+*`,
          nodes: [declaration({ prop: "-webkit-margin-start", value: columnGap })],
        }),
        // An icon next to bare text: the text is no element, so the icon takes the space.
        ruleNode({
          selector: `html.no-flex-gap ${parent.selector}:not(.grid):not(.inline-grid):not(.flex-col)>svg:only-child`,
          nodes: [declaration({ prop: "-webkit-margin-end", value: columnGap })],
        }),
      );
    }
    if (rowGap !== null) {
      added.push(
        ruleNode({
          selector: `html.no-flex-gap .flex-col${parent.selector}>*+*`,
          nodes: [declaration({ prop: "margin-top", value: rowGap })],
        }),
      );
    }
    parent.after(added);
  });
}

function unwrap(rule: AtRule): void {
  if (rule.nodes === undefined || rule.nodes.length === 0) {
    rule.remove();
  } else {
    rule.replaceWith(rule.nodes);
  }
}

const legacyPlugin: Plugin = {
  postcssPlugin: "legacy-browsers",
  Once(root) {
    const initial: Array<string> = [];
    // Unwrapping moves rules around while walking, so it repeats until nothing is left.
    for (let found = true; found;) {
      found = false;
      root.walkAtRules((rule) => {
        if (
          rule.name === "layer" ||
          (rule.name === "supports" && rule.params.includes("color-mix"))
        ) {
          unwrap(rule);
          found = true;
        }
      });
    }
    root.walkAtRules("property", (rule) => {
      rule.walkDecls("initial-value", (decl) => {
        initial.push(`${rule.params}:${decl.value}`);
      });
      rule.remove();
    });
    const frames = new Set<Rule>();
    root.walkAtRules(/keyframes$/u, (rule) => {
      rule.walkRules((frame) => {
        frames.add(frame);
      });
    });
    root.walkRules((rule) => {
      fixSelectors(rule);
      lowerDeclarations(rule);
      lowerTransforms(rule, frames.has(rule));
    });
    aspectFallback(root);
    flexGapFallback(root);
    // The rise-in effect needs the page script, and the blurred title words are heavy for old
    // phones: show both plainly.
    root.append(
      parse(
        ".reveal{opacity:1!important;transform:none!important}.word-in{animation:none!important}",
      ),
    );
    root.prepend(parse(`*,::before,::after,::backdrop{${RESET_TRANSFORM};${initial.join(";")}}`));
  },
};

export function legacyCss(source: string): string {
  const lowered = transform({
    filename: "styles.css",
    code: Buffer.from(source),
    minify: false,
    targets: OLD_BROWSERS,
  }).code.toString();
  // Not minified again: that step would fold some of the rewritten selectors back into :is().
  return postcss([legacyPlugin]).process(lowered, { from: undefined }).css;
}

// Writes styles-<hash>.legacy.css next to each built stylesheet.
export function legacyCssPlugin(): VitePlugin {
  return {
    name: "legacy-css",
    apply: "build",
    generateBundle(_options, bundle) {
      for (const [fileName, item] of Object.entries(bundle)) {
        if (
          item.type === "asset" &&
          fileName.endsWith(".css") &&
          !fileName.endsWith(".legacy.css")
        ) {
          // The text of the stylesheet, whether the bundle holds it as text or as bytes.
          const asText = z.string().safeParse(item.source);
          const text = asText.success
            ? asText.data
            : new TextDecoder().decode(z.instanceof(Uint8Array).parse(item.source));
          this.emitFile({
            type: "asset",
            fileName: fileName.replace(/.css$/u, ".legacy.css"),
            source: legacyCss(text),
          });
        }
      }
    },
  };
}
