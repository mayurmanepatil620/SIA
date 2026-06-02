import { Link } from "react-router-dom";
import lotusDawn from "@/assets/lotus-dawn.jpg";
import heroMandala from "@/assets/hero-mandala.jpg";
import { useSiteContent } from "@/hooks/useSiteContent";

export function BlogTicker() {
  const { blogs } = useSiteContent();
  const loop = [...blogs, ...blogs];

  return (
    <section className="section-even overflow-hidden py-16">
      <div className="sia-container mb-6 flex items-end justify-between gap-4">
        <h2 className="sia-h2">Latest Blogs</h2>
        <Link to="/blog" className="story-link text-sm font-semibold uppercase tracking-[0.06em] text-primary">
          View all
        </Link>
      </div>

      <div className="overflow-hidden">
        <div className="ticker-track flex w-max gap-4 px-4 sm:gap-5 sm:px-6 md:px-8">
          {loop.map((post, index) => (
            <article
              key={`${post.slug}-${index}`}
              className="w-[300px] shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-soft sm:w-[340px]"
            >
              <img
                src={
                  ("imageDataUrl" in post && typeof post.imageDataUrl === "string"
                    ? post.imageDataUrl
                    : undefined) ||
                  post.imageUrl ||
                  (index % 2 === 0 ? lotusDawn : heroMandala)
                }
                alt={post.title}
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
                width={900}
                height={506}
              />
              <div className="space-y-2 p-4">
                <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">{post.category}</p>
                <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-primary">{post.title}</h3>
                <p className="line-clamp-2 text-sm text-muted-foreground">{post.excerpt}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}