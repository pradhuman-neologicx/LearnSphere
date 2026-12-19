import Link from "next/link";
import { ArrowRight, Calendar, FileText, Mail } from "lucide-react";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/features/website/components/page-hero";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export function LegalPage({
  badge,
  title,
  description,
  lastUpdated,
  sections,
}: {
  badge: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <PageHero badge={badge} title={title} description={description} />

      <section className="pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="space-y-4 lg:sticky lg:top-24">
                <Card className="p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <FileText className="size-3.5 text-primary" />
                    On This Page
                  </div>
                  <nav aria-label="Legal sections" className="mt-4">
                    <ul className="space-y-2 text-sm">
                      {sections.map((section, index) => (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
                          >
                            <span className="mt-0.5 text-xs font-semibold text-primary/80">
                              {index + 1}.
                            </span>
                            <span>{section.title}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>

                  <div className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <Calendar className="size-3.5 shrink-0 text-primary" />
                    <span>Last updated: {lastUpdated}</span>
                  </div>
                </Card>

                <Card className="p-6">
                  <h2 className="text-sm font-bold text-foreground">
                    Questions about this policy?
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    If you have questions regarding our legal terms or data
                    practices, reach out to our team.
                  </p>
                  <div className="mt-4 flex flex-col gap-2">
                    <a
                      href="mailto:hello@learnsphere.edu"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                    >
                      <Mail className="size-3.5" />
                      hello@learnsphere.edu
                    </a>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary"
                    >
                      Contact support <ArrowRight className="size-3" />
                    </Link>
                  </div>
                </Card>
              </div>
            </aside>

            <div className="space-y-6 lg:col-span-8">
              {sections.map((section, index) => (
                <Card
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 p-6 sm:p-8"
                >
                  <h2 className="flex items-baseline gap-2.5 text-xl font-bold text-foreground">
                    <span className="text-base font-bold text-primary">
                      {index + 1}.
                    </span>
                    <span>{section.title}</span>
                  </h2>
                  <div className="mt-3.5 space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                    {section.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                  </div>
                  {section.bullets && section.bullets.length > 0 ? (
                    <ul className="mt-4 space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
                      {section.bullets.map((bullet, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
