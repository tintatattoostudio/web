import Image from 'next/image';
import type { PortfolioPost } from '@/lib/instagram/store';

type PortfolioGridProps = {
  slug: string;
  posts: Array<PortfolioPost>;
  labels: {
    fromInstagram: string;
    openInInstagram: string;
    /** Fallback and suffix for image alt text, e.g. "Tattoo by Lana, …". */
    alt: string;
  };
};

function altText(post: PortfolioPost, fallback: string): string {
  const firstLine = post.caption?.split('\n')[0]?.trim() ?? '';
  if (!firstLine) return fallback;
  const short =
    firstLine.length > 120 ? `${firstLine.slice(0, 117).trimEnd()}…` : firstLine;
  return `${short} – ${fallback}`;
}

export function PortfolioGrid({ slug, posts, labels }: PortfolioGridProps) {
  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {posts.map((post) => (
        <li
          key={post.id}
          className="overflow-hidden rounded-lg border border-border/40 bg-muted/30"
        >
          <div className="relative aspect-square">
            <Image
              src={`/media/instagram/${slug}/${post.file}`}
              alt={altText(post, labels.alt)}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 p-3 text-xs">
            <span className="text-muted-foreground">{labels.fromInstagram}</span>
            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline underline-offset-4 hover:text-muted-foreground"
            >
              {labels.openInInstagram}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
