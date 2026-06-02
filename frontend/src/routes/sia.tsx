import { useState } from "react";
import { motion } from "framer-motion";
import { LotusDivider } from "@/components/common/LotusDivider";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import jakePortrait from "@/assets/jake-portrait.jpg";

const tabs = ["About SIA", "Jake Light", "Our Mission", "Activities"] as const;

export default function SIAPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("About SIA");

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-8">
        <div className="sia-container">
          <h1 className="sia-h1">Shifting Into Awareness</h1>
          <p className="mt-3 max-w-2xl sia-body">
            A living sanctuary for seekers returning to direct awareness through satsang, practice,
            and timeless wisdom.
          </p>
        </div>
      </section>

      <section className="section-even sticky top-16 z-30 border-y border-border/60 py-4 backdrop-blur-sm">
        <div className="sia-container">
          <div className="relative flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActive(tab)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold ${
                  active === tab ? "text-primary-foreground" : "text-primary"
                }`}
              >
                {active === tab && (
                  <motion.span
                    layoutId="sia-tab"
                    className="absolute inset-0 -z-10 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 340, damping: 30 }}
                  />
                )}
                {tab}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section-odd py-16">
        <div className="sia-container">
          {active === "About SIA" && (
            <div className="space-y-8">
              <p className="sia-body reveal-on-scroll max-w-3xl">
                SIA stands as a bridge between ancient inner science and modern life. Through direct
                inquiry, embodied practices, and sacred dialogue, seekers are guided from conceptual
                knowledge into lived awareness.
              </p>
              <div className="grid gap-4 md:grid-cols-4">
                {[
                  "2009 · First global interfaith journey begins",
                  "2014 · Jake begins intimate satsang circles",
                  "2019 · SIA webinars reach global seekers",
                  "2024 · Retreat pathways expand worldwide",
                ].map((item) => (
                  <article
                    key={item}
                    className="sia-card reveal-on-scroll text-sm leading-7 text-muted-foreground"
                  >
                    {item}
                  </article>
                ))}
              </div>
              <blockquote className="font-display text-4xl italic text-primary/80 reveal-on-scroll">
                “All deep wisdom is within each of us, cultivated through many lifetimes.”
              </blockquote>
            </div>
          )}

          {active === "Jake Light" && (
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="reveal-on-scroll overflow-hidden rounded-3xl border border-gold/60">
                <img
                  src={jakePortrait}
                  alt="Jake Light"
                  className="aspect-[4/5] w-full object-cover"
                  width={1024}
                  height={1280}
                  loading="lazy"
                />
              </div>
              <div className="space-y-6 reveal-on-scroll">
                <p className="sia-body">
                  Jake Light&apos;s path traveled through multiple wisdom traditions before
                  dissolving into direct recognition — awareness as the ground of all life. His
                  teaching style is intimate, practical, and uncompromisingly compassionate.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {["Kundalini Yoga", "Bhakti Yoga", "Raja Yoga", "Gyana Yoga"].map((badge) => (
                    <div key={badge} className="sia-card text-center font-medium text-primary">
                      {badge}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "Our Mission" && (
            <div className="space-y-8">
              <p className="font-display text-5xl italic text-primary reveal-on-scroll">
                To support awakening in everyday life.
              </p>
              <div className="grid gap-6 md:grid-cols-3">
                {[
                  ["Vision", "A world where awareness informs action, relationship, and service."],
                  ["Values", "Humility, direct experience, devotion, and compassionate clarity."],
                  [
                    "Approach",
                    "Live satsang, contemplative study, breathwork, and embodied inquiry.",
                  ],
                ].map(([title, text]) => (
                  <article key={title} className="sia-card reveal-on-scroll">
                    <h3 className="sia-h3">{title}</h3>
                    <p className="mt-3 sia-body">{text}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {active === "Activities" && (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {["Satsangs", "Webinars", "Retreats", "Online Courses", "Blog", "Community"].map(
                (activity) => (
                  <article key={activity} className="sia-card reveal-on-scroll">
                    <h3 className="sia-h3">{activity}</h3>
                    <p className="mt-2 sia-body">
                      Immersive guidance and practical tools for deepening awareness.
                    </p>
                    <a
                      href="#"
                      className="mt-4 inline-flex text-sm font-semibold uppercase tracking-[0.06em] text-primary"
                    >
                      Explore →
                    </a>
                  </article>
                ),
              )}
            </div>
          )}
        </div>
      </section>
      <LotusDivider />
    </AnimatedPage>
  );
}
