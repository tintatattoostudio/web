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
    <ul className="-mx-5 grid grid-cols-2 gap-1 sm:mx-0 md:grid-cols-3 md:gap-2">
      {posts.map((post) => (
        <li key={post.id} className="group bg-black">
          <div className="relative aspect-square overflow-hidden" data-reveal="image">
            <Image
              src={`/media/instagram/${slug}/${post.file}`}
              alt={altText(post, labels.alt)}
              fill
              sizes="(min-width: 768px) 33vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-3 px-2 text-xs sm:px-0">
            <span className="text-muted-foreground">{labels.fromInstagram}</span>
            <a
              href={post.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-link inline-flex min-h-10 items-center font-medium"
            >
              {labels.openInInstagram}
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
