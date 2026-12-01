import { useState } from "react";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

export default function ProductGallery({ images, name }) {
  const list = images?.length ? images : [""];
  const [active, setActive] = useState(0);
  const current = list[Math.min(active, list.length - 1)];

  return (
    <div>
      <div className="monolith overflow-hidden bg-surface">
        <Image src={current} alt={name} className="aspect-square w-full object-cover" />
      </div>
      {list.length > 1 ? (
        <div className="mt-3 flex gap-2.5">
          {list.map((src, index) => (
            <button
              key={`${src}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`صورة ${index + 1}`}
              className={cn(
                "h-16 w-16 overflow-hidden rounded-xl border bg-surface transition-colors",
                index === active ? "border-primary" : "border-border hover:border-primary/40",
              )}
            >
              <Image src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}