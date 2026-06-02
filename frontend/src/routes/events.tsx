import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { useSearchParams } from "react-router-dom";
import gallerySatsang from "@/assets/gallery-satsang.jpg";
import retreatMountain from "@/assets/retreat-mountain.jpg";
import scriptureStudy from "@/assets/scripture-study.jpg";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { useCart } from "@/components/common/CartContext";
import { useRegionalPricing } from "@/hooks/useRegionalPricing";
import { useSiteContent } from "@/hooks/useSiteContent";
import {
  eventFilters,
  eventsData,
} from "@/utils/constants";
import {
  loadRetreatInquiries,
  saveRetreatInquiries,
  type RetreatInquiry,
} from "@/utils/contentStore";

type RetreatLeadForm = {
  fullName: string;
  email: string;
  phone: string;
  participants: number;
  preferredRetreat: string;
  message: string;
};

const subscriptionPlans = [
  {
    id: "sub-satsang-basic",
    name: "Satsang Core",
    validity: "1 Month",
    details: "Daily satsang Zoom access + 1 premium webinar.",
    price: "$49",
  },
  {
    id: "sub-satsang-pro",
    name: "Satsang Pro",
    validity: "1 Month",
    details: "Daily satsang Zoom access + 2 premium webinars.",
    price: "$79",
  },
];

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const [activeFilter, setActiveFilter] = useState<(typeof eventFilters)[number]>("All");
  const [submitted, setSubmitted] = useState(false);
  const { webinars, retreats } = useSiteContent();
  const { addToCart } = useCart();
  const { localizePrice } = useRegionalPricing();
  const { register, handleSubmit, reset } = useForm<RetreatLeadForm>();

  useEffect(() => {
    const type = searchParams.get("type")?.toLowerCase();
    if (type === "free-satsang") {
      setActiveFilter("Free Satsang");
      return;
    }
    if (type === "webinars") {
      setActiveFilter("Webinars");
      return;
    }
    if (type === "retreats") {
      setActiveFilter("Retreats");
      return;
    }
    setActiveFilter("All");
  }, [searchParams]);

  const filtered = useMemo(() => {
    if (activeFilter === "All") return eventsData;
    return eventsData.filter((event) => event.type === activeFilter);
  }, [activeFilter]);

  const retreatCards = useMemo(() => {
    if (retreats.length > 0) return retreats;
    return eventsData
      .filter((event) => event.type === "Retreats")
      .map((event) => ({
        id: event.id,
        title: event.title,
        date: event.date,
        location: event.location,
        description: event.description,
        price: event.price,
        imageUrl: retreatMountain,
      }));
  }, [retreats]);

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-14">
        <div className="sia-container">
          <h1 className="sia-h1">Satsang, Webinars & Retreats</h1>
          <p className="mt-3 max-w-2xl sia-body">
            Structured live learning with guided Zoom sessions, premium webinars, and immersive
            retreat experiences.
          </p>
        </div>
      </section>

      <section className="section-even sticky top-[68px] z-20 border-y border-border/50 py-4">
        <div className="sia-container flex flex-wrap gap-2">
          {eventFilters.map((filter) => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-primary/40 bg-transparent text-primary"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </section>

      <section className="section-odd py-14">
        <div className="sia-container grid gap-6 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((event, index) => (
              <motion.article
                key={event.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -24 }}
                className={`sia-card relative overflow-hidden p-0 ${event.past ? "grayscale" : ""}`}
              >
                <img
                  src={
                    event.type === "Retreats"
                      ? retreatMountain
                      : event.type === "Webinars"
                        ? scriptureStudy
                        : index % 2 === 0
                          ? gallerySatsang
                          : scriptureStudy
                  }
                  alt={event.title}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                  width={1200}
                  height={800}
                />
                <div className="space-y-3 p-5">
                {event.past && (
                  <span className="absolute right-3 top-3 rounded-full bg-muted px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    Completed
                  </span>
                )}
                <span className="inline-flex rounded-full bg-purple-pale px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                  {event.type}
                </span>
                <h2 className="mt-3 font-display text-2xl text-primary">{event.title}</h2>
                <p className="mt-2 text-sm uppercase tracking-[0.08em] text-muted-foreground">
                  {event.date}
                </p>
                <p className="text-sm text-muted-foreground">{event.location}</p>
                <p className="mt-4 text-sm leading-7 text-muted-foreground">{event.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                      {event.title}
                    </span>
                    <span className="font-semibold text-primary">{localizePrice(event.price)}</span>
                  </div>
                  <button
                    className="rounded-full border border-primary bg-primary px-4 py-2 text-xs font-semibold uppercase tracking-[0.05em] text-primary-foreground"
                    onClick={() =>
                      addToCart({
                        id: `${event.id}-event`,
                        category: "Practices",
                        title: event.title,
                        description: event.description,
                        duration: "1 session",
                        lessons: 1,
                        rating: 4.9,
                        price: localizePrice(event.price === "FREE" ? "$0" : event.price),
                        imageUrl:
                          event.type === "Retreats"
                            ? retreatMountain
                            : event.type === "Webinars"
                              ? scriptureStudy
                              : gallerySatsang,
                      })
                    }
                  >
                    {event.price === "FREE" ? "Join Free" : "Add to Cart"}
                  </button>
                </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </section>

      <section className="section-even py-16">
        <div className="sia-container space-y-7">
          <h2 className="sia-h2">Monthly Subscription Plans (Satsang + Webinar)</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {subscriptionPlans.map((plan, index) => (
              <article key={plan.id} className="sia-card overflow-hidden p-0">
                <img
                  src={index === 0 ? gallerySatsang : scriptureStudy}
                  alt={plan.name}
                  className="aspect-[21/9] w-full object-cover"
                  loading="lazy"
                  width={1400}
                  height={900}
                />
                <div className="space-y-3 p-5">
                  <span className="inline-flex rounded-full bg-purple-pale px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                    {plan.validity} Validity
                  </span>
                  <h3 className="sia-h3">{plan.name}</h3>
                  <p className="text-sm leading-7 text-muted-foreground">{plan.details}</p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-primary">{localizePrice(plan.price)}</span>
                    <button
                      className="sia-button-primary"
                      onClick={() =>
                        addToCart({
                          id: plan.id,
                          category: "Practices",
                          title: `${plan.name} Subscription`,
                          description: plan.details,
                          duration: "1 month",
                          lessons: 30,
                          rating: 5,
                          price: localizePrice(plan.price),
                          imageUrl: index === 0 ? gallerySatsang : scriptureStudy,
                        })
                      }
                    >
                      Buy Plan
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-odd py-16">
        <div className="sia-container space-y-8">
          <h2 className="sia-h2">Premium Webinar Sessions (Individual Purchase)</h2>
          <div className="grid gap-6 lg:grid-cols-3">
            {webinars.map((webinar, index) => (
              <article key={webinar.id} className="sia-card overflow-hidden p-0">
                <img
                  src={
                    ("imageDataUrl" in webinar ? webinar.imageDataUrl : undefined) ||
                    ("imageUrl" in webinar ? webinar.imageUrl : undefined) ||
                    (index % 2 === 0 ? scriptureStudy : gallerySatsang)
                  }
                  alt={webinar.title}
                  className="aspect-video w-full object-cover"
                  loading="lazy"
                  width={1200}
                  height={800}
                />
                <div className="space-y-3 p-5">
                  <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
                    Zoom Session · {webinar.date}
                  </p>
                  <h3 className="sia-h3">{webinar.title}</h3>
                  <p className="text-sm leading-7 text-muted-foreground">{webinar.description}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-primary">{localizePrice(webinar.price || "$29")}</span>
                    <button
                      className="sia-button-outline"
                      onClick={() =>
                        addToCart({
                          id: `${webinar.id}-single`,
                          category: "Scriptures",
                          title: webinar.title,
                          description: webinar.description,
                          duration: "1 live webinar",
                          lessons: 1,
                          rating: 5,
                          price: localizePrice(webinar.price || "$29"),
                          imageUrl:
                            ("imageDataUrl" in webinar ? webinar.imageDataUrl : undefined) ||
                            ("imageUrl" in webinar ? webinar.imageUrl : undefined) ||
                            scriptureStudy,
                        })
                      }
                    >
                      Buy Webinar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-even py-16">
        <div className="sia-container space-y-8">
          <h2 className="sia-h2">Retreats (Managed by Admin)</h2>
          <div className="grid gap-6 lg:grid-cols-2">
            {retreatCards.map((retreat) => (
              <article key={retreat.id} className="relative overflow-hidden rounded-3xl">
                <img
                  src={
                    ("imageDataUrl" in retreat ? retreat.imageDataUrl : undefined) ||
                    retreat.imageUrl ||
                    retreatMountain
                  }
                  alt={retreat.title}
                  className="aspect-[21/10] w-full object-cover"
                  width={1400}
                  height={900}
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary/20" />
                <div className="absolute inset-0 flex flex-col justify-end gap-2 p-6 text-primary-foreground">
                  <span className="inline-flex w-fit rounded-full bg-gold px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-primary">
                    Retreat Program
                  </span>
                  <h3 className="text-2xl font-semibold md:text-3xl">{retreat.title}</h3>
                  <p className="text-sm text-primary-foreground/85">{retreat.date} · {retreat.location}</p>
                  <p className="max-w-xl text-sm text-primary-foreground/85">{retreat.description}</p>
                  <p className="font-semibold">Starting at {localizePrice(retreat.price)}</p>
                </div>
              </article>
            ))}
          </div>

          <form
            className="sia-card"
            onSubmit={handleSubmit((values) => {
              const next: RetreatInquiry = {
                id: crypto.randomUUID(),
                createdAt: new Date().toISOString(),
                ...values,
              };
              const previous = loadRetreatInquiries();
              saveRetreatInquiries([...previous, next]);
              setSubmitted(true);
              reset();
            })}
          >
            <h3 className="sia-h3">Retreat Interest Form</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Submit your details to request a retreat seat. Admin will review all submissions.
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              <input className="h-12 rounded-xl border border-input px-4" placeholder="Full Name" {...register("fullName", { required: true })} />
              <input type="email" className="h-12 rounded-xl border border-input px-4" placeholder="Email" {...register("email", { required: true })} />
              <input className="h-12 rounded-xl border border-input px-4" placeholder="Phone / WhatsApp" {...register("phone", { required: true })} />
              <input type="number" min={1} className="h-12 rounded-xl border border-input px-4" placeholder="Participants" {...register("participants", { required: true, valueAsNumber: true })} />
              <input className="h-12 rounded-xl border border-input px-4 md:col-span-2" placeholder="Preferred Retreat" {...register("preferredRetreat", { required: true })} />
              <textarea className="min-h-28 rounded-xl border border-input px-4 py-3 md:col-span-2" placeholder="Message / Requirements" {...register("message", { required: true })} />
            </div>
            <button className="sia-button-primary mt-5">Submit Retreat Request</button>
            {submitted ? (
              <p className="mt-3 rounded-xl bg-purple-pale p-3 text-sm text-primary">
                Request submitted. Admin has received your retreat notification.
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </AnimatedPage>
  );
}
