import { Mail, MapPin, Phone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/features/website/components/contact-form";
import { PageHero } from "@/features/website/components/page-hero";

export default function WebsiteContactPage() {
  return (
    <>
      <PageHero
        badge="Contact Us"
        title="Let's talk about your learning goals."
        description="Whether you're a prospective learner with questions about a syllabus or an institution evaluating LearnSphere for your cohorts, our team is ready to help."
      />

      <section className="pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-5">
              <Card className="p-6">
                <h2 className="text-lg font-bold text-foreground">
                  Direct Channels
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Reach our admissions and institutional onboarding team
                  directly.
                </p>

                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-background/60 p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                      <Mail className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Email
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        hello@learnsphere.edu
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-background/60 p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                      <Phone className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Phone
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        +1 (555) 234-8910
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-background/60 p-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-primary">
                      <MapPin className="size-4" />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground">
                        Campus &amp; HQ
                      </p>
                      <p className="text-sm font-semibold text-foreground">
                        420 Congress Ave, Austin, TX
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
