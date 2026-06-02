import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import heroSanctuary from "@/assets/hero-sanctuary.mp4.asset.json";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!heroRef.current || !contentRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tween = gsap.to(contentRef.current, {
      yPercent: 8,
      ease: "none",
      scrollTrigger: {
        trigger: heroRef.current,
        scrub: true,
      },
    });

    return () => {
      tween.kill();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <section
      ref={heroRef}
      className="section-odd relative min-h-[92svh] overflow-hidden pt-28 md:pt-32"
    >
      <div className="absolute inset-0 z-0">
        <video
          src={heroSanctuary.url}
          className="size-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-background/90 via-background/70 to-background" />

      <div ref={contentRef} className="sia-container relative z-20 flex items-center pb-16 md:pb-20">
        <div className="max-w-3xl space-y-6">
          <motion.h1
            className="sia-display max-w-2xl text-primary"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            Awakening the Light Within
          </motion.h1>
          <motion.p
            className="max-w-2xl text-base text-muted-foreground sm:text-lg"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            Jake Light · Spiritual Guide · The Pathless Path
          </motion.p>
          <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <a href="#journey" className="sia-button-primary w-full sm:w-auto">
              Explore the Journey
            </a>
            <a href="#satsang" className="sia-button-outline w-full sm:w-auto">
              Watch Free Satsang
            </a>
          </motion.div>

          <motion.div
            className="grid max-w-2xl grid-cols-1 gap-3 pt-2 sm:grid-cols-3"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {[
              "Daily guided satsang sessions",
              "Live Zoom webinar deep-dives",
              "Applied wisdom for modern life",
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-border/70 bg-card/75 px-4 py-3 text-sm font-medium text-foreground backdrop-blur"
              >
                {item}
              </div>
            ))}
          </motion.div>
          <div className="pointer-events-none absolute -left-6 top-1/3 h-5 w-5 rounded-full bg-gold/70 float-petal" />
          <div className="pointer-events-none absolute right-6 top-16 h-4 w-4 rounded-full bg-purple-light/70 float-petal" />
          <div className="pointer-events-none absolute left-12 bottom-10 h-3 w-3 rounded-full bg-purple-light/60 float-petal" />
          <div className="pointer-events-none absolute right-20 bottom-8 h-5 w-5 rounded-full bg-gold/75 float-petal" />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-1 text-xs uppercase tracking-[0.12em] text-muted-foreground">
        <ChevronDown className="h-4 w-4 animate-bounce" />
        <span>Scroll to discover</span>
      </div>
    </section>
  );
}
