import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { AccessibilityMenu } from "@/components/site/accessibility-menu";
import { DesignContext } from "@/components/site/design-context";
import { ErrorPage, NotFoundPage } from "@/components/site/page-problem";
import { Toaster } from "@/components/ui/sonner";
import { loadDesign } from "@/lib/api";
import appCss from "../styles.css?url";
import { LEGACY_STYLES_SCRIPT, LIGHTS_SCRIPT, THEME_SCRIPT } from "../lib/theme";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return <NotFoundPage />;
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <ErrorPage
      onRetry={() => {
        void router.invalidate();
        reset();
      }}
    />
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  loader: () => loadDesign(),
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "40e5EJXUvBV5VJMhEHNyTsxWx6ZOx72vSyyJVTmtUAM" },
      { title: "אירועי השם הפקות" },
      {
        name: "description",
        content:
          "בואו לשיר איתנו! ערבים של שירה, ניגונים ושמחה, שבהם אמונה פוגשת מוזיקה. כל התאריכים והעדכונים כאן.",
      },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "אירועי השם הפקות" },
      {
        property: "og:description",
        content:
          "בואו לשיר איתנו! ערבים של שירה, ניגונים ושמחה, שבהם אמונה פוגשת מוזיקה. כל התאריכים והעדכונים כאן.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Rubik:wght@500;600;700;800&family=Heebo:wght@300;400;500;700&family=IBM+Plex+Mono:wght@400;600&display=swap",
      },
      { rel: "icon", href: "/favicon-48-v4.png", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/favicon-192-v4.png", type: "image/png", sizes: "192x192" },
      { rel: "shortcut icon", href: "/favicon-v3.ico" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon-v3.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LIGHTS_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: LEGACY_STYLES_SCRIPT }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const design = Route.useLoaderData();

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <a href="#main-content" className="skip-link">
        דילוג לתוכן המרכזי
      </a>
      <DesignContext value={design}>
        <Outlet />
      </DesignContext>
      <AccessibilityMenu />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
