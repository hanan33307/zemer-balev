import { ExternalLink, Pin } from "lucide-react";
import type { ReactElement } from "react";

import { Container } from "@/components/site/stage-decor";
import { photoUrl } from "@/lib/gallery";
import type { Pinned } from "@/lib/pinned";

// The post pinned at the very top of the home page.
// imageSrc replaces the stored picture, so the admin can preview one that is not saved yet.
export function PinnedPost({ post, imageSrc }: { post: Pinned; imageSrc?: string }): ReactElement {
  const picture = imageSrc ?? (post.image.length > 0 ? photoUrl(post.image) : "");
  const outside = post.buttonUrl.startsWith("http");
  const look = post.important
    ? "border-2 border-amber-500 bg-amber-100 text-amber-950"
    : "border border-neon/40 bg-card text-card-foreground";
  return (
    <section aria-label="הודעה מוצמדת" className="bg-background py-4 sm:py-6">
      <Container>
        <div
          className={`grid min-w-0 gap-4 rounded-3xl p-4 sm:p-6 ${look} ${
            picture.length > 0 ? "sm:grid-cols-[minmax(0,1fr)_14rem] sm:items-center" : ""
          }`}
        >
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold opacity-70">
              <Pin className="size-3.5" />
              מוצמד
            </p>
            {post.title.length > 0 && (
              <h2 className="mt-1 font-display text-xl font-extrabold leading-tight sm:text-2xl">
                {post.title}
              </h2>
            )}
            {post.text.length > 0 && (
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed sm:text-lg">
                {post.text}
              </p>
            )}
            {post.buttonLabel.length > 0 && post.buttonUrl.length > 0 && (
              <a
                href={post.buttonUrl}
                {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
              >
                {post.buttonLabel}
                {outside && <ExternalLink className="size-4" />}
              </a>
            )}
          </div>
          {picture.length > 0 && (
            <img
              src={picture}
              alt=""
              className="max-h-72 w-full rounded-2xl object-cover sm:max-h-none"
            />
          )}
        </div>
      </Container>
    </section>
  );
}
