import type { AnyRouter } from "@tanstack/react-router";
import { z } from "zod";

// Static sitemap URLs update automatically from each route's staticData.sitemap.
// Fix missing decisions in the route itself. Server-only (used by /sitemap.xml).

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    // Required so every new route makes an explicit sitemap decision.
    sitemap: boolean | "exclude-subtree";
  }
}

export const sitemapRouteInventoryVersion = 1;

const routeSchema = z.object({
  id: z.string(),
  fullPath: z.string(),
  isRoot: z.boolean().optional(),
  parentRoute: z.object({ id: z.string() }).loose().optional(),
  options: z
    .object({
      staticData: z.object({ sitemap: z.union([z.boolean(), z.literal("exclude-subtree")]) }).partial().optional(),
    })
    .loose(),
});
type SitemapRoute = z.infer<typeof routeSchema>;

function isIncluded(route: SitemapRoute, byId: Map<string, SitemapRoute>): boolean {
  if (route.isRoot === true || route.options.staticData?.sitemap !== true) {
    return false;
  }
  let parentId = route.parentRoute?.id;
  while (parentId !== undefined) {
    const parent = byId.get(parentId);
    if (parent === undefined) {
      break;
    }
    if (parent.options.staticData?.sitemap === "exclude-subtree") {
      return false;
    }
    parentId = parent.parentRoute?.id;
  }
  return true;
}

export function sitemapStaticPaths(router: AnyRouter): Array<string> {
  const routes = z.array(routeSchema).parse(Object.values(router.routesById));
  const byId = new Map(routes.map((route) => [route.id, route]));
  const paths = new Set<string>();
  for (const route of routes) {
    if (!isIncluded(route, byId) || /[$*]/u.test(route.fullPath)) {
      continue;
    }
    const path = route.fullPath.length > 1 ? route.fullPath.replace(/\/$/u, "") : "/";
    paths.add(path);
  }
  return Array.from(paths);
}

export interface SitemapEntry {
  path: string;
  lastmod?: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function sitemapXML(baseURL: string, entries: Array<SitemapEntry>): string {
  const origin = new URL(baseURL);
  const urls: Array<string> = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    if (!entry.path.startsWith("/") || entry.path.startsWith("//")) {
      throw new Error("Invalid sitemap path");
    }
    const url = new URL(entry.path, origin);
    if (seen.has(url.href)) {
      continue;
    }
    seen.add(url.href);
    const lastmod = entry.lastmod === undefined ? "" : `<lastmod>${escapeXml(entry.lastmod)}</lastmod>`;
    urls.push(`<url><loc>${escapeXml(url.href)}</loc>${lastmod}</url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
}
