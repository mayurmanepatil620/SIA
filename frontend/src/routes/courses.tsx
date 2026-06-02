import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import ReactPlayer from "react-player";
import { ShoppingCart, X } from "lucide-react";
import scriptureStudy from "@/assets/scripture-study.jpg";
import retreatMountain from "@/assets/retreat-mountain.jpg";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { useCart } from "@/components/common/CartContext";
import { useRegionalPricing } from "@/hooks/useRegionalPricing";
import { useSiteContent } from "@/hooks/useSiteContent";

const tabs = ["SIA Practices", "Scriptures"] as const;

export default function CoursesPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]>("SIA Practices");
  const { courses } = useSiteContent();
  const { addToCart } = useCart();
  const { localizePrice } = useRegionalPricing();
  const [selected, setSelected] = useState<(typeof courses)[number] | null>(null);

  const filtered = useMemo(() => {
    if (tab === "SIA Practices") return courses.filter((course) => course.category === "Practices");
    return courses.filter((course) => course.category === "Scriptures");
  }, [courses, tab]);

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-14">
        <div className="sia-container">
          <h1 className="sia-h1">Transform From Within</h1>
          <p className="mt-3 sia-body">
            Guided pathways in embodied practice and timeless scripture wisdom.
          </p>
        </div>
      </section>

      <section className="section-even py-6">
        <div className="sia-container flex gap-2">
          {tabs.map((value) => (
            <button
              key={value}
              onClick={() => setTab(value)}
              className={`relative rounded-full px-5 py-2.5 text-sm font-semibold ${
                tab === value ? "text-primary-foreground" : "text-primary"
              }`}
            >
              {tab === value && (
                <motion.span
                  layoutId="course-tab"
                  className="absolute inset-0 -z-10 rounded-full bg-primary"
                />
              )}
              {value}
            </button>
          ))}
        </div>
      </section>

      <section className="section-odd py-14">
        <div className="sia-container grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course, index) => (
            <article
              key={course.id}
              className="sia-card reveal-on-scroll group cursor-pointer overflow-hidden p-0"
              onClick={() => setSelected(course)}
            >
              {tab === "Scriptures" && <div className="h-2 w-full bg-secondary" />}
              <div className="overflow-hidden">
                <img
                  src={
                    course.imageDataUrl ||
                    course.imageUrl ||
                    (index % 2 === 0 ? retreatMountain : scriptureStudy)
                  }
                  alt={course.title}
                  className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                  width={1200}
                  height={800}
                  loading="lazy"
                />
              </div>
              <div className="space-y-3 p-5">
                <span className="inline-flex rounded-full bg-purple-pale px-3 py-1 text-xs font-semibold uppercase tracking-[0.05em] text-primary">
                  {course.category}
                </span>
                <h2 className="font-display text-[22px] leading-tight text-primary">
                  {course.title}
                </h2>
                <p className="line-clamp-2 text-sm leading-7 text-muted-foreground">
                  {course.description}
                </p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {course.duration} · {course.lessons} lessons
                  </span>
                  <span className="font-semibold text-primary">★ {course.rating}</span>
                </div>
                <p className="font-semibold text-primary">{localizePrice(course.price)}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button className="sia-button-outline w-full">Details</button>
                  <button
                    className="sia-button-primary w-full"
                    onClick={(event) => {
                      event.stopPropagation();
                      addToCart({
                        ...course,
                        category: course.category === "Scriptures" ? "Scriptures" : "Practices",
                        price: localizePrice(course.price),
                        imageUrl:
                          course.imageDataUrl ||
                          course.imageUrl ||
                          (index % 2 === 0 ? retreatMountain : scriptureStudy),
                      });
                    }}
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selected && (
        <div className="fixed inset-0 z-[60] bg-primary/50 p-4 backdrop-blur-sm md:p-10">
          <div className="mx-auto max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-card p-6 md:p-8">
            <div className="mb-4 flex items-start justify-between gap-4">
              <h3 className="sia-h2 text-4xl">{selected.title}</h3>
              <button
                className="rounded-full border border-border p-2"
                onClick={() => setSelected(null)}
                aria-label="Close course modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="sia-body">
              {selected.description} This immersive program includes guided practice, weekly
              reflection prompts, and satsang support.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-border">
              <div className="aspect-video">
                <ReactPlayer
                  src="https://www.youtube.com/watch?v=2OEL4P1Rz04"
                  width="100%"
                  height="100%"
                  controls
                />
              </div>
            </div>
            <div className="mt-6 space-y-3">
              {(selected.lessonItems && selected.lessonItems.length > 0
                ? selected.lessonItems
                : selected.lessonTitles && selected.lessonTitles.length > 0
                  ? selected.lessonTitles.map((title) => ({ title, videoDataUrl: "" }))
                  : [
                      { title: "Introduction & Orientation", videoDataUrl: "" },
                      { title: "Core Teachings", videoDataUrl: "" },
                      { title: "Embodied Practice", videoDataUrl: "" },
                      { title: "Integration & Support", videoDataUrl: "" },
                    ]
              ).map((lesson: { title: string; videoDataUrl?: string }, index: number) => (
                <details
                  key={`${lesson.title}-${index}`}
                  className="rounded-xl border border-border p-4"
                >
                  <summary className="cursor-pointer text-sm font-semibold uppercase tracking-[0.06em] text-primary">
                    {lesson.title}
                  </summary>
                  {lesson.videoDataUrl ? (
                    <video
                      src={lesson.videoDataUrl}
                      controls
                      preload="metadata"
                      className="mt-3 aspect-video w-full rounded-lg border border-border bg-background"
                    />
                  ) : (
                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                      A focused module with guided exercises, reflection prompts, and contemplative
                      transmission.
                    </p>
                  )}
                </details>
              ))}
            </div>
          </div>
        </div>
      )}
    </AnimatedPage>
  );
}
