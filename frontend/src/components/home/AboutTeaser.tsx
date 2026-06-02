import { Link } from "react-router-dom";
import jakePortrait from "@/assets/jake-portrait.jpg";

export function AboutTeaser() {
  return (
    <section id="journey" className="section-even py-20">
      <div className="sia-container grid gap-10 lg:grid-cols-2">
        <div className="reveal-on-scroll relative overflow-hidden rounded-3xl border border-gold/60 bg-card p-3">
          <img
            src={jakePortrait}
            alt="Jake Light in contemplative pose"
            className="aspect-[4/5] w-full rounded-2xl object-cover"
            width={1024}
            height={1280}
            loading="lazy"
          />
        </div>
        <div className="reveal-on-scroll space-y-6">
          <h2 className="sia-h2">Meet Jake Light</h2>
          <p className="sia-body">
            Jake Light traversed the landscapes of all world religions, ultimately discovering every
            tradition points to the same One Source. Today he guides seekers on the Pathless Path —
            beyond all paths.
          </p>
          <blockquote className="relative rounded-2xl border border-primary/20 bg-card/70 p-6 font-display text-2xl italic text-primary/90">
            <span className="pointer-events-none absolute -left-1 top-0 text-7xl leading-none text-primary/15">
              “
            </span>
            All deep wisdom is within each of us, cultivated through many lifetimes.
          </blockquote>
          <Link
            to="/sia"
            className="story-link text-sm font-semibold uppercase tracking-[0.08em] text-primary"
          >
            Read Jake&apos;s Full Story →
          </Link>
        </div>
      </div>
    </section>
  );
}
