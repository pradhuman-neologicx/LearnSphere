import type { ReactNode } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function PageHero({
  badge,
  title,
  description,
  backgroundImage = "/images/page_hero.png",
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
        <div className="relative flex min-h-68 items-center overflow-hidden rounded-3xl border border-border bg-foreground p-7 text-white shadow-sm sm:min-h-80 sm:p-10 lg:min-h-88 lg:p-12">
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
            className="absolute inset-0 bg-gradient-to-r from-[#071d49]/95 via-[#071d49]/70 to-transparent lg:from-[#071d49]/80 lg:via-[#071d49]/30 lg:to-transparent"
          />

          <div className="relative z-10 max-w-xl">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
              {badge}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              {title}
            </h1>
            <p className="mt-3.5 text-sm leading-relaxed text-slate-200 sm:text-base">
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
