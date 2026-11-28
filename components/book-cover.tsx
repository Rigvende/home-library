import Image from "next/image";
import { ViewTransition } from "react";
import { cn } from "@/lib/utils";

export function BookCover({
  id,
  title,
  coverUrl,
  className,
  priority = false,
}: {
  id: number;
  title: string;
  coverUrl: string | null;
  className?: string;
  priority?: boolean;
}) {
  return (
    <ViewTransition name={`book-${id}`} share="morph" default="none">
      <div
        className={cn(
          "relative overflow-hidden rounded-md bg-accent-soft shadow-sm",
          className,
        )}
      >
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={`Cover of ${title}`}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 50vw, 200px"
            priority={priority}
          />
        ) : (
          <div className="flex h-full min-h-40 items-center justify-center bg-accent p-3 text-center text-sm text-white">
            {title}
          </div>
        )}
      </div>
    </ViewTransition>
  );
}
