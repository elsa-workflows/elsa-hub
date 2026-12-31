import { ArrowRight, ArrowUpRight, BookOpen, Github } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Layout } from "@/components/layout/Layout";
import { Seo } from "@/components/Seo";
import {
  ELSA4_ARCHITECTURE_PILLARS,
  ELSA4_EXECUTION_MODELS,
  ELSA4_EXECUTION_SCOPE,
  ELSA4_FIELD_GUIDE_DESCRIPTION,
  ELSA4_FIELD_GUIDE_URL,
  ELSA4_FOUNDATION_SOURCE_URL,
  ELSA4_LAUNCH_URL,
  ELSA4_PREVIEW_DESCRIPTION,
  ELSA4_PREVIEW_DOCS_URL,
  ELSA4_PREVIEW_GUIDES,
  ELSA4_PREVIEW_H1,
  ELSA4_PREVIEW_INTRO,
  ELSA4_PREVIEW_NOTES,
  ELSA4_PREVIEW_PATH,
  ELSA4_PREVIEW_SECTIONS,
  ELSA4_PREVIEW_TITLE,
  ELSA4_PUBLICATION_DESCRIPTION,
} from "@/lib/elsa4Preview";

const ELSA4_SCREENSHOTS = [
  {
    src: "/elsa-4/elsa4-04-designer_studio-7cb2f2c2_act-4.0.5-preview.png",
    alt: "Elsa Studio designer with a Flowchart containing a single Write Line activity",
    caption: "Design a workflow in Studio",
  },
  {
    src: "/elsa-4/elsa4-06-executables_studio-7cb2f2c2_act-4.0.5-preview.png",
    alt: "Elsa Studio Executables list showing a published workflow artifact with Inspect, Run and Export actions",
    caption: "Run a published artifact",
  },
  {
    src: "/elsa-4/elsa4-07-run-timeline_studio-7cb2f2c2_act-4.0.5-preview.png",
    alt: "Completed workflow run 14J7GJS3fOg with the Write Line activity marked Completed and its execution timeline",
    caption: "Inspect a completed run",
  },
] as const;

export default function Elsa4Preview() {
  return (
    <Layout>
      <Seo
        path={ELSA4_PREVIEW_PATH}
        title={ELSA4_PREVIEW_TITLE}
        description={ELSA4_PREVIEW_DESCRIPTION}
      />

      <div>
        <section className="border-b border-border/60 bg-surface-subtle">
          <div className="container py-16 md:py-24">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-medium uppercase tracking-[0.14em] text-brand">
                Elsa 4 · Preview
              </p>
              <h1 className="mb-6 font-display text-4xl font-semibold leading-[1.05] tracking-tight md:text-5xl lg:text-6xl">
                {ELSA4_PREVIEW_H1}
              </h1>
              <p className="mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                {ELSA4_PREVIEW_INTRO}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button size="lg" className="gap-2" asChild>
                  <a href={ELSA4_LAUNCH_URL} target="_blank" rel="noopener noreferrer">
                    Discover Elsa 4
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="gap-2" asChild>
                  <a href={ELSA4_FIELD_GUIDE_URL} target="_blank" rel="noopener noreferrer">
                    <BookOpen className="h-4 w-4" />
                    Explore the field guide
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="gap-2" asChild>
                  <a href={ELSA4_PREVIEW_DOCS_URL} target="_blank" rel="noopener noreferrer">
                    <BookOpen className="h-4 w-4" />
                    Read preview docs
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="gap-2" asChild>
                  <a href={ELSA4_FOUNDATION_SOURCE_URL} target="_blank" rel="noopener noreferrer">
                    <Github className="h-4 w-4" />
                    View source
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" className="gap-2" asChild>
                  <a href="https://elsa-playground.sfmskywalker.chatgpt.site/" target="_blank" rel="noopener noreferrer">
                    Try ElsaScript
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/60 py-10 md:py-12">
          <div className="container flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl">
              <p className="mb-2 text-sm font-medium text-brand">Architecture & field notes</p>
              <h2 className="mb-3 font-display text-2xl font-semibold">Elsa 4 illustrated field guide</h2>
              <p className="leading-relaxed text-muted-foreground">{ELSA4_FIELD_GUIDE_DESCRIPTION}</p>
            </div>
            <Button variant="outline" className="shrink-0 self-start gap-2 lg:self-center" asChild>
              <a href={ELSA4_FIELD_GUIDE_URL} target="_blank" rel="noopener noreferrer">
                Visit Elsa Foundation
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </section>

        <section className="py-16 md:py-20">
          <div className="container">
            <div className="mb-10 max-w-2xl">
              <h2 className="mb-3 font-display text-3xl font-semibold">Why Elsa 4?</h2>
              <p className="text-lg text-muted-foreground">Keep the strengths of Elsa 3 while giving each responsibility a clearer home.</p>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
              {ELSA4_ARCHITECTURE_PILLARS.map((pillar) => (
                <div key={pillar.title} className="border-t border-border pt-5">
                  <h3 className="mb-3 text-xl font-semibold">{pillar.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{pillar.description}</p>
                </div>
              ))}
            </div>
            <div className="mt-12 border-t border-border pt-8">
              <h3 className="mb-3 text-xl font-semibold">A published artifact is the boundary</h3>
              <p className="max-w-4xl leading-relaxed text-muted-foreground">{ELSA4_PUBLICATION_DESCRIPTION}</p>
            </div>
          </div>
        </section>

        <section className="border-y border-border/60 bg-surface-subtle py-16 md:py-20">
          <div className="container">
            <div className="mb-10 max-w-2xl">
              <p className="mb-3 text-sm font-medium text-brand">Execution models</p>
              <h2 className="mb-3 font-display text-3xl font-semibold">Choose the model that fits the work</h2>
              <p className="text-lg text-muted-foreground">Native workflows run today. The rest are marked with where they stand.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {ELSA4_EXECUTION_MODELS.map((model) => (
                <article key={model.title} className="rounded-lg border border-border bg-card p-6">
                  <span className="mb-4 inline-block rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">{model.status}</span>
                  <h3 className="mb-3 text-xl font-semibold">{model.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{model.description}</p>
                </article>
              ))}
            </div>
            <p className="mt-6 max-w-4xl text-sm leading-relaxed text-muted-foreground">{ELSA4_EXECUTION_SCOPE}</p>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="container">
            <div className="mb-10 max-w-2xl">
              <p className="mb-3 text-sm font-medium uppercase tracking-[0.14em] text-brand">
                Engine, extensions, and visual designer
              </p>
              <h2 className="mb-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                Start with the parts documented today.
              </h2>
              <p className="text-lg text-muted-foreground">
                Explore the Essentials, Extensions, and Studio parts of the Foundation repository, with guides to help you get started.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {ELSA4_PREVIEW_SECTIONS.map((section) => (
                <article key={section.title} className="flex h-full flex-col rounded-xl border border-border bg-card p-6 md:p-7">
                  <h3 className="mb-3 text-xl font-semibold">{section.title}</h3>
                  <p className="mb-6 flex-1 leading-relaxed text-muted-foreground">{section.description}</p>
                  <a
                    href={section.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    Read {section.title} docs
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  {"sourceHref" in section && (
                    <a
                      href={section.sourceHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                    >
                      Browse Studio source
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-border/60 bg-surface-subtle py-16 md:py-24">
          <div className="container">
            <div className="mb-10 max-w-2xl">
              <h2 className="mb-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                Build your first local workflow
              </h2>
              <p className="text-lg text-muted-foreground">
                Start with the local setup, then create and run a small workflow. Each guide identifies the preview revisions it covers.
              </p>
            </div>

            <ul className="grid gap-4 md:grid-cols-3">
              {ELSA4_PREVIEW_GUIDES.map((guide) => (
                <li key={guide.title} className="rounded-xl border border-border bg-card p-6">
                  <h3 className="mb-2 text-lg font-semibold">{guide.title}</h3>
                  <p className="mb-5 text-sm leading-relaxed text-muted-foreground">{guide.description}</p>
                  <a
                    href={guide.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                  >
                    Open guide
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              <div className="grid gap-5 md:grid-cols-3">
                {ELSA4_SCREENSHOTS.map((shot) => (
                  <figure key={shot.src} className="overflow-hidden rounded-xl border border-border bg-card">
                    <img
                      src={shot.src}
                      alt={shot.alt}
                      width={1600}
                      height={1000}
                      sizes="(min-width: 768px) 33vw, 100vw"
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full"
                    />
                    <figcaption className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
                      {shot.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Screenshots: Elsa Studio rev 7cb2f2c2; Write Line 4.0.5-preview, Flowchart 4.0.3-preview. The preview UI may change.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 md:py-24">
          <div className="container">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="mb-3 text-sm font-medium uppercase tracking-[0.14em] text-brand">
                  Preview scope
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                  Check the version behind each example.
                </h2>
              </div>
              <div className="rounded-xl border border-border bg-card p-6 md:p-8">
                <ul className="space-y-5">
                  {ELSA4_PREVIEW_NOTES.map((note) => (
                    <li key={note} className="flex gap-3 leading-relaxed text-muted-foreground">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8 border-t border-border pt-6">
                  <a
                    href={ELSA4_PREVIEW_GUIDES[2].href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
                  >
                    Contribute documentation
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-8">
              <Button variant="ghost" className="gap-2 px-0" asChild>
                <a href={ELSA4_PREVIEW_DOCS_URL} target="_blank" rel="noopener noreferrer">
                  Browse all Elsa 4 preview docs
                  <ArrowRight className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}
