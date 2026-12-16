import { ExternalLink } from "lucide-react";
import type { ReactElement } from "react";

import { Container, Reveal } from "@/components/site/stage-decor";
import { photoUrl } from "@/lib/gallery";
import type { Project } from "@/lib/project";

// The explanation itself: title, text, steps, button and picture.
// imageSrc replaces the stored picture, so the admin can preview one that is not saved yet.
export function ProjectCard({
  project,
  imageSrc,
  onButton,
}: {
  project: Project;
  imageSrc?: string;
  // Called when the button is used, so a window around the card can close.
  onButton?: () => void;
}): ReactElement {
  const picture = imageSrc ?? (project.image.length > 0 ? photoUrl(project.image) : "");
  const outside = project.buttonUrl.startsWith("http");
  const steps = project.steps.filter((step) => step.length > 0);
  return (
    <div
      className={`grid min-w-0 gap-6 rounded-3xl border border-neon/40 bg-card p-5 text-card-foreground sm:p-8 ${
        picture.length > 0 ? "md:grid-cols-[minmax(0,1fr)_18rem] md:items-center" : ""
      }`}
    >
      <div className="min-w-0">
        {project.title.length > 0 && (
          <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
            {project.title}
          </h2>
        )}
        {project.text.length > 0 && (
          <p className="mt-3 whitespace-pre-line text-base leading-relaxed sm:text-lg">
            {project.text}
          </p>
        )}
        {steps.length > 0 && (
          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {steps.map((step, index) => (
              <li
                key={`${String(index)}-${step}`}
                className="flex min-w-0 items-start gap-3 rounded-2xl bg-secondary p-3"
              >
                <span className="mono-nums flex size-8 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {index + 1}
                </span>
                <span className="min-w-0 pt-0.5 font-medium">{step}</span>
              </li>
            ))}
          </ol>
        )}
        {project.buttonLabel.length > 0 && project.buttonUrl.length > 0 && (
          <a
            href={project.buttonUrl}
            onClick={onButton}
            {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-5 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
          >
            {project.buttonLabel}
            {outside && <ExternalLink className="size-4" />}
          </a>
        )}
      </div>
      {picture.length > 0 && (
        <img
          src={picture}
          alt=""
          className="max-h-80 w-full rounded-2xl object-cover md:max-h-none"
        />
      )}
    </div>
  );
}

// The block at the top of the home page that explains the project.
export function ProjectBlock({
  project,
  imageSrc,
}: {
  project: Project;
  imageSrc?: string;
}): ReactElement {
  return (
    <section
      id="project"
      aria-label="על הפרויקט"
      className="scroll-mt-24 bg-background py-8 sm:py-14"
    >
      <Container>
        <Reveal>
          <ProjectCard project={project} {...(imageSrc === undefined ? {} : { imageSrc })} />
        </Reveal>
      </Container>
    </section>
  );
}
