import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function PageHero({
  badge,
  title,
  description,
  backgroundImage = "/images/page_hero.svg",
  backgroundAlt = "LearnSphere learning workspace",
  actions,
  className,
}: {
  badge: ReactNode;
  title: string;
  description: string;
  backgroundImage?: string;
  backgroundAlt?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("py-6 sm:py-8", className)}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative flex min-h-68 items-center overflow-hidden rounded-3xl border border-border bg-abyss p-7 text-on-abyss shadow-sm sm:min-h-80 sm:p-10 lg:min-h-88 lg:p-12">
          <Image
            src={backgroundImage}
            alt={backgroundAlt}
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover object-right"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-abyss/95 via-abyss/70 to-transparent lg:from-abyss/80 lg:via-abyss/30 lg:to-transparent"
          />

          <div className="relative z-10 max-w-xl">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-on-abyss-border bg-abyss-deep/70 px-3 py-1 text-xs font-semibold text-accent backdrop-blur-xs">
              {badge}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-on-abyss sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              {title}
            </h1>
            <p className="mt-3.5 text-sm leading-relaxed text-on-abyss-muted sm:text-base">
              {description}
            </p>
            {actions ? (
              <div className="mt-6 flex flex-wrap gap-3">{actions}</div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
