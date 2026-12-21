import { Globe, Minus } from "lucide-react";

export function WebsiteBadge({ url }: { url: string | null }) {
  if (!url) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Minus className="h-3 w-3" />
        None
      </span>
    );
  }
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-400"
    >
      <Globe className="h-3 w-3" />
      Visit
    </a>
  );
}
