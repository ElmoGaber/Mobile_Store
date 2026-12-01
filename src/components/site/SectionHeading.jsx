import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SectionHeading({ eyebrow, title, description, to, action, className }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow ? (
          <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/8 px-3 py-1 text-xs font-bold text-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-spark" />
            {eyebrow}
          </span>
        ) : null}
        <h2 className="text-2xl font-extrabold leading-tight sm:text-[34px]">{title}</h2>
        {description ? (
          <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground sm:text-base">{description}</p>
        ) : null}
      </div>
      {to && action ? (
        <Link
          to={to}
          className="group inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-bold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {action}
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </Link>
      ) : null}
    </div>
  );
}