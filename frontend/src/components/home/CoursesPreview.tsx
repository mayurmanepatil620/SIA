import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import { ShoppingCart } from "lucide-react";
import "swiper/css";
import scriptureStudy from "@/assets/scripture-study.jpg";
import retreatMountain from "@/assets/retreat-mountain.jpg";
import { useCart } from "@/components/common/CartContext";
import { useRegionalPricing } from "@/hooks/useRegionalPricing";
import { useSiteContent } from "@/hooks/useSiteContent";

export function CoursesPreview() {
  const { courses } = useSiteContent();
  const { addToCart } = useCart();
  const { localizePrice } = useRegionalPricing();

  return (
    <section className="section-odd py-20">
      <div className="sia-container space-y-10">
        <div className="reveal-on-scroll">
          <h2 className="sia-h2">Begin Your Journey</h2>
        </div>

        <Swiper
          modules={[Navigation]}
          spaceBetween={18}
          slidesPerView={1.1}
          breakpoints={{ 768: { slidesPerView: 2.2 }, 1280: { slidesPerView: 3.5 } }}
        >
          {courses.map((course, index) => (
            <SwiperSlide key={course.id}>
              <article className="sia-card reveal-on-scroll overflow-hidden p-0">
                <div className="overflow-hidden">
                  <img
                    src={course.imageDataUrl || course.imageUrl || (index % 2 === 0 ? retreatMountain : scriptureStudy)}
                    alt={course.title}
                    className="aspect-video w-full object-cover transition duration-500 hover:scale-105"
                    loading="lazy"
                    width={1200}
                    height={800}
                  />
                </div>
                <div className="p-5">
                  <span className="inline-flex rounded-full bg-purple-pale px-3 py-1 text-xs font-semibold uppercase tracking-[0.05em] text-primary">
                    {course.category}
                  </span>
                  <h3 className="mt-3 font-display text-3xl leading-tight text-primary">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {course.description}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="font-semibold text-primary">{localizePrice(course.price)}</span>
                    <span className="text-muted-foreground">{course.duration}</span>
                  </div>
                  <button
                    className="sia-button-primary mt-5 w-full"
                    aria-label={`Add ${course.title} to cart`}
                    onClick={() =>
                      addToCart({
                        ...course,
                        category: course.category === "Scriptures" ? "Scriptures" : "Practices",
                        price: localizePrice(course.price),
                        imageUrl: course.imageDataUrl || course.imageUrl || (index % 2 === 0 ? retreatMountain : scriptureStudy),
                      })
                    }
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                  </button>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
