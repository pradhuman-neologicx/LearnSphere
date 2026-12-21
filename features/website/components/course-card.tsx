import Image from "next/image";
import Link from "next/link";
import { Clock3, Star, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Course } from "@/lib/api/types";

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.slug}`} className="group block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-md">
        <div className="relative h-44 w-full overflow-hidden bg-muted">
          <Image
            src={course.image}
            alt={course.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 "
          />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-xs">
              {course.category}
            </span>
          </div>
          <div className="absolute top-3 right-3">
            <Badge
              variant={course.isFree ? "success" : "secondary"}
              className="shadow-xs"
            >
              {course.priceLabel}
            </Badge>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="font-semibold text-primary">{course.level}</span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="size-3.5" /> {course.duration}
            </span>
          </div>

          <h3 className="mt-2.5 line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-primary">
            {course.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {course.subtitle}
          </p>

          <div className="mt-auto pt-4">
            <p className="text-xs font-medium text-muted-foreground">
              Instructor:{" "}
              <span className="text-foreground">{course.instructor}</span>
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Star className="size-3.5 fill-accent text-accent" />
                {course.rating}
                <span className="font-normal text-muted-foreground">
                  ({course.reviewsCount})
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-muted-foreground">
                <Users className="size-3.5" /> {course.students}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
