import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ExternalLink, Pencil, PlusCircle, Sparkles, Trash2 } from "lucide-react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import {
  loadCoupons,
  loadManagedBlogs,
  loadManagedCourses,
  loadManagedRetreats,
  loadManagedWebinars,
  loadRetreatInquiries,
  saveCoupons,
  saveManagedBlogs,
  saveManagedCourses,
  saveManagedRetreats,
  saveManagedWebinars,
  toSlug,
  type Coupon,
  type CourseLesson,
  type ManagedBlog,
  type ManagedCourse,
  type ManagedRetreat,
  type ManagedWebinar,
  type RetreatInquiry,
} from "@/utils/contentStore";

type Tab = "dashboard" | "courses" | "webinars" | "retreats" | "blogs" | "coupons" | "inquiries";

type CourseFormState = {
  title: string;
  category: "Practices" | "Scriptures";
  price: string;
  duration: string;
  lessons: number;
  lessonTitles: string[];
  lessonItems: CourseLesson[];
  rating: number;
  description: string;
};

type WebinarFormState = {
  title: string;
  date: string;
  price: string;
  link: string;
  description: string;
};

type RetreatFormState = {
  title: string;
  date: string;
  location: string;
  price: string;
  description: string;
};

type BlogFormState = {
  title: string;
  category: string;
  author: string;
  readTime: string;
  excerpt: string;
  content: string;
};

const DEFAULT_COURSE_FORM: CourseFormState = {
  title: "",
  category: "Practices",
  price: "",
  duration: "",
  lessons: 8,
  lessonTitles: [""],
  lessonItems: [{ title: "", videoDataUrl: "", videoName: "" }],
  rating: 4.8,
  description: "",
};

const DEFAULT_WEBINAR_FORM: WebinarFormState = {
  title: "",
  date: "",
  price: "$19",
  link: "",
  description: "",
};

const DEFAULT_RETREAT_FORM: RetreatFormState = {
  title: "",
  date: "",
  location: "",
  price: "$699",
  description: "",
};

const DEFAULT_BLOG_FORM: BlogFormState = {
  title: "",
  category: "Spirituality",
  author: "Admin",
  readTime: "6 min read",
  excerpt: "",
  content: "",
};

async function fileToDataUrl(file: File | null) {
  if (!file) return "";
  return new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

function makeFallbackImage(label: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='64' viewBox='0 0 96 64'><rect width='96' height='64' fill='hsl(309 12% 92%)'/><text x='48' y='36' text-anchor='middle' font-family='serif' font-size='12' fill='hsl(310 20% 34%)'>${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ADMIN_LABEL_CLASS = "text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground";
const ADMIN_INPUT_CLASS =
  "h-12 w-full rounded-full border border-border bg-input px-4 text-foreground placeholder:text-muted-foreground";
const ADMIN_TEXTAREA_CLASS =
  "min-h-32 w-full rounded-3xl border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground";

function AdminFormField({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`space-y-2 ${className ?? ""}`}>
      <span className={ADMIN_LABEL_CLASS}>{label}</span>
      {children}
    </label>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [isAuthed, setIsAuthed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [courses, setCourses] = useState<ManagedCourse[]>([]);
  const [webinars, setWebinars] = useState<ManagedWebinar[]>([]);
  const [retreats, setRetreats] = useState<ManagedRetreat[]>([]);
  const [blogs, setBlogs] = useState<ManagedBlog[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [inquiries, setInquiries] = useState<RetreatInquiry[]>([]);
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editingWebinarId, setEditingWebinarId] = useState<string | null>(null);
  const [editingRetreatId, setEditingRetreatId] = useState<string | null>(null);
  const [editingBlogSlug, setEditingBlogSlug] = useState<string | null>(null);
  const [courseForm, setCourseForm] = useState<CourseFormState>(DEFAULT_COURSE_FORM);
  const [webinarForm, setWebinarForm] = useState<WebinarFormState>(DEFAULT_WEBINAR_FORM);
  const [retreatForm, setRetreatForm] = useState<RetreatFormState>(DEFAULT_RETREAT_FORM);
  const [blogForm, setBlogForm] = useState<BlogFormState>(DEFAULT_BLOG_FORM);

  useEffect(() => {
    setIsAuthed(window.localStorage.getItem("sia-admin-auth") === "true");
    setHydrated(true);
    setCourses(loadManagedCourses());
    setWebinars(loadManagedWebinars());
    setRetreats(loadManagedRetreats());
    setBlogs(loadManagedBlogs());
    setCoupons(loadCoupons());
    setInquiries(loadRetreatInquiries());
  }, []);

  const stats = useMemo(
    () => [
      { label: "Managed Courses", value: courses.length },
      { label: "Managed Webinars", value: webinars.length },
      { label: "Managed Retreats", value: retreats.length },
      { label: "Managed Blogs", value: blogs.length },
      { label: "Coupons", value: coupons.length },
      { label: "Retreat Inquiries", value: inquiries.length },
    ],
    [
      blogs.length,
      coupons.length,
      courses.length,
      inquiries.length,
      retreats.length,
      webinars.length,
    ],
  );

  const resetCourseEditor = () => {
    setEditingCourseId(null);
    setCourseForm(DEFAULT_COURSE_FORM);
  };

  const updateCourseLesson = (index: number, value: string) => {
    setCourseForm((prev) => ({
      ...prev,
      lessonTitles: prev.lessonTitles.map((lesson, lessonIndex) =>
        lessonIndex === index ? value : lesson,
      ),
      lessonItems: prev.lessonItems.map((lesson, lessonIndex) =>
        lessonIndex === index ? { ...lesson, title: value } : lesson,
      ),
    }));
  };

  const updateCourseLessonVideo = async (index: number, file: File | null) => {
    const videoDataUrl = await fileToDataUrl(file);
    const videoName = file?.name ?? "";
    setCourseForm((prev) => ({
      ...prev,
      lessonItems: prev.lessonItems.map((lesson, lessonIndex) =>
        lessonIndex === index ? { ...lesson, videoDataUrl, videoName } : lesson,
      ),
    }));
  };

  const addCourseLesson = () => {
    setCourseForm((prev) => ({
      ...prev,
      lessonTitles: [...prev.lessonTitles, ""],
      lessonItems: [...prev.lessonItems, { title: "", videoDataUrl: "", videoName: "" }],
    }));
  };

  const removeCourseLesson = (index: number) => {
    setCourseForm((prev) => {
      if (prev.lessonTitles.length <= 1) {
        return { ...prev, lessonTitles: [""] };
      }
      return {
        ...prev,
        lessonTitles: prev.lessonTitles.filter((_, lessonIndex) => lessonIndex !== index),
        lessonItems: prev.lessonItems.filter((_, lessonIndex) => lessonIndex !== index),
      };
    });
  };

  const resetWebinarEditor = () => {
    setEditingWebinarId(null);
    setWebinarForm(DEFAULT_WEBINAR_FORM);
  };

  const resetRetreatEditor = () => {
    setEditingRetreatId(null);
    setRetreatForm(DEFAULT_RETREAT_FORM);
  };

  const resetBlogEditor = () => {
    setEditingBlogSlug(null);
    setBlogForm(DEFAULT_BLOG_FORM);
  };

  const handlePostSave = () => {
    setActiveTab("dashboard");
  };

  const deleteCourse = (id: string) => {
    const updated = courses.filter((item) => item.id !== id);
    setCourses(updated);
    if (editingCourseId === id) resetCourseEditor();
    saveManagedCourses(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const deleteWebinar = (id: string) => {
    const updated = webinars.filter((item) => item.id !== id);
    setWebinars(updated);
    if (editingWebinarId === id) resetWebinarEditor();
    saveManagedWebinars(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const deleteRetreat = (id: string) => {
    const updated = retreats.filter((item) => item.id !== id);
    setRetreats(updated);
    if (editingRetreatId === id) resetRetreatEditor();
    saveManagedRetreats(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const deleteBlog = (slug: string) => {
    const updated = blogs.filter((item) => item.slug !== slug);
    setBlogs(updated);
    if (editingBlogSlug === slug) resetBlogEditor();
    saveManagedBlogs(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const updateCourse = (id: string, updater: (item: ManagedCourse) => ManagedCourse) => {
    const updated = courses.map((item) => (item.id === id ? updater(item) : item));
    setCourses(updated);
    saveManagedCourses(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const updateWebinar = (id: string, updater: (item: ManagedWebinar) => ManagedWebinar) => {
    const updated = webinars.map((item) => (item.id === id ? updater(item) : item));
    setWebinars(updated);
    saveManagedWebinars(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const updateRetreat = (id: string, updater: (item: ManagedRetreat) => ManagedRetreat) => {
    const updated = retreats.map((item) => (item.id === id ? updater(item) : item));
    setRetreats(updated);
    saveManagedRetreats(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const updateBlog = (slug: string, updater: (item: ManagedBlog) => ManagedBlog) => {
    const updated = blogs.map((item) => (item.slug === slug ? updater(item) : item));
    setBlogs(updated);
    saveManagedBlogs(updated);
    window.dispatchEvent(new Event("sia-content-updated"));
  };

  const editCourse = (course: ManagedCourse) => {
    setActiveTab("courses");
    setEditingCourseId(course.id);
    setCourseForm({
      title: course.title,
      category: course.category,
      price: course.price,
      duration: course.duration,
      lessons: course.lessons,
      lessonTitles:
        course.lessonTitles && course.lessonTitles.length > 0
          ? [...course.lessonTitles]
          : Array.from(
              { length: Math.max(1, course.lessons) },
              (_, index) => `Lesson ${index + 1}`,
            ),
      lessonItems:
        course.lessonItems && course.lessonItems.length > 0
          ? course.lessonItems.map((lesson) => ({ ...lesson }))
          : (course.lessonTitles && course.lessonTitles.length > 0
              ? course.lessonTitles
              : Array.from(
                  { length: Math.max(1, course.lessons) },
                  (_, index) => `Lesson ${index + 1}`,
                )
            ).map((title) => ({ title, videoDataUrl: "", videoName: "" })),
      rating: course.rating,
      description: course.description,
    });
  };

  const editWebinar = (webinar: ManagedWebinar) => {
    setActiveTab("webinars");
    setEditingWebinarId(webinar.id);
    setWebinarForm({
      title: webinar.title,
      date: webinar.date,
      price: webinar.price || "$19",
      link: webinar.link || "",
      description: webinar.description,
    });
  };

  const editRetreat = (retreat: ManagedRetreat) => {
    setActiveTab("retreats");
    setEditingRetreatId(retreat.id);
    setRetreatForm({
      title: retreat.title,
      date: retreat.date,
      location: retreat.location,
      price: retreat.price,
      description: retreat.description,
    });
  };

  const editBlog = (blog: ManagedBlog) => {
    setActiveTab("blogs");
    setEditingBlogSlug(blog.slug);
    setBlogForm({
      title: blog.title,
      category: blog.category,
      author: blog.author,
      readTime: blog.readTime,
      excerpt: blog.excerpt,
      content: blog.body.join("\n"),
    });
  };

  if (hydrated && !isAuthed) {
    return <Navigate to="/admin/login" replace />;
  }

  const blogSlugPreview =
    editingBlogSlug ?? (blogForm.title ? toSlug(blogForm.title) : "post-slug");
  const blogDatePreview = new Date().toLocaleDateString();

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-16">
        <div className="sia-container space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="sia-h1">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage courses, webinars, retreats, blogs, coupons, and retreat leads.
              </p>
            </div>
            <button
              type="button"
              className="sia-button-outline"
              onClick={() => {
                window.localStorage.removeItem("sia-admin-auth");
                window.location.href = "/admin/login";
              }}
            >
              Logout
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.map((card) => (
              <article key={card.label} className="sia-card">
                <p className="text-xs uppercase tracking-[0.06em] text-muted-foreground">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-4xl text-primary">{card.value}</p>
              </article>
            ))}
          </div>

          <nav className="flex flex-wrap gap-2">
            {[
              ["dashboard", "Dashboard"],
              ["courses", "Courses"],
              ["webinars", "Webinars"],
              ["retreats", "Retreats"],
              ["blogs", "Blogs"],
              ["coupons", "Coupons"],
              ["inquiries", "Inquiries"],
            ].map(([key, label]) => (
              <button
                key={key}
                className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                  activeTab === key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-primary/30 text-primary"
                }`}
                onClick={() => setActiveTab(key as Tab)}
              >
                {label}
              </button>
            ))}
          </nav>

          {activeTab === "dashboard" && (
            <div className="grid gap-4 md:grid-cols-2">
              <article className="sia-card">
                <h2 className="sia-h3">Quick Actions</h2>
                <div className="mt-4 grid gap-2">
                  <button
                    className="sia-button-outline justify-start"
                    onClick={() => setActiveTab("courses")}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add a course
                  </button>
                  <button
                    className="sia-button-outline justify-start"
                    onClick={() => setActiveTab("webinars")}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add a webinar
                  </button>
                  <button
                    className="sia-button-outline justify-start"
                    onClick={() => setActiveTab("retreats")}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add a retreat
                  </button>
                  <button
                    className="sia-button-outline justify-start"
                    onClick={() => setActiveTab("blogs")}
                  >
                    <PlusCircle className="mr-2 h-4 w-4" /> Add a blog post
                  </button>
                  <button
                    className="sia-button-outline justify-start"
                    onClick={() => setActiveTab("coupons")}
                  >
                    <Sparkles className="mr-2 h-4 w-4" /> Generate coupon
                  </button>
                </div>
              </article>
              <article className="sia-card">
                <h2 className="sia-h3">Store Preview</h2>
                <p className="mt-2 text-sm text-muted-foreground">Check frontend views anytime:</p>
                <div className="mt-4">
                  <Link to="/" className="sia-button-outline">
                    <ExternalLink className="mr-2 h-4 w-4" /> Visit Site
                  </Link>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 text-sm">
                  <Link
                    to="/courses"
                    className="rounded-full border border-primary/30 px-3 py-2 text-primary"
                  >
                    Courses
                  </Link>
                  <Link
                    to="/blog"
                    className="rounded-full border border-primary/30 px-3 py-2 text-primary"
                  >
                    Blogs
                  </Link>
                  <Link
                    to="/events"
                    className="rounded-full border border-primary/30 px-3 py-2 text-primary"
                  >
                    Events
                  </Link>
                  <Link
                    to="/cart"
                    className="rounded-full border border-primary/30 px-3 py-2 text-primary"
                  >
                    Cart
                  </Link>
                </div>
              </article>
            </div>
          )}

          {activeTab === "courses" && (
            <article className="sia-card space-y-6">
              <h2 className="sia-h3">{editingCourseId ? "Edit Course" : "Add Course"}</h2>
              <form
                className="grid gap-4 md:grid-cols-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const imageDataUrl = await fileToDataUrl((data.get("image") as File) || null);
                  const normalizedLessonItems = courseForm.lessonItems
                    .map((lesson) => ({
                      ...lesson,
                      title: lesson.title.trim(),
                      videoDataUrl: lesson.videoDataUrl || "",
                      videoName: lesson.videoName || "",
                    }))
                    .filter((lesson) => lesson.title);
                  const next: ManagedCourse = {
                    id: editingCourseId ?? crypto.randomUUID(),
                    title: courseForm.title,
                    category: courseForm.category,
                    description: courseForm.description,
                    duration: courseForm.duration,
                    lessons: normalizedLessonItems.length || 1,
                    lessonTitles: normalizedLessonItems.map((lesson) => lesson.title),
                    lessonItems: normalizedLessonItems,
                    rating: courseForm.rating,
                    price: courseForm.price,
                    imageDataUrl,
                  };
                  const updated = editingCourseId
                    ? courses.map((item) =>
                        item.id === editingCourseId
                          ? {
                              ...item,
                              ...next,
                              imageDataUrl: imageDataUrl || item.imageDataUrl,
                            }
                          : item,
                      )
                    : [...courses, next];
                  setCourses(updated);
                  saveManagedCourses(updated);
                  window.dispatchEvent(new Event("sia-content-updated"));
                  resetCourseEditor();
                  handlePostSave();
                }}
              >
                <AdminFormField label="Course Title" className="md:col-span-2">
                  <input
                    name="title"
                    required
                    value={courseForm.title}
                    onChange={(event) =>
                      setCourseForm((prev) => ({ ...prev, title: event.target.value }))
                    }
                    placeholder="Course title"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Category">
                  <select
                    name="category"
                    value={courseForm.category}
                    onChange={(event) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        category: event.target.value === "Scriptures" ? "Scriptures" : "Practices",
                      }))
                    }
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option>Practices</option>
                    <option>Scriptures</option>
                  </select>
                </AdminFormField>
                <AdminFormField label="Lessons">
                  <div className="space-y-3 rounded-2xl border border-border/70 bg-background/70 p-3">
                    {courseForm.lessonItems.map((lesson, index) => (
                      <div
                        key={`lesson-${index}`}
                        className="rounded-2xl border border-border bg-card p-3"
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
                            Session {index + 1}
                          </p>
                          <button
                            type="button"
                            className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full border border-destructive/40 text-destructive"
                            onClick={() => removeCourseLesson(index)}
                            aria-label={`Remove lesson ${index + 1}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          <input
                            value={lesson.title}
                            onChange={(event) => updateCourseLesson(index, event.target.value)}
                            placeholder="Session Title"
                            className={ADMIN_INPUT_CLASS}
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              id={`lesson-video-${index}`}
                              type="file"
                              accept="video/mp4,video/*"
                              onChange={(event) =>
                                updateCourseLessonVideo(index, event.target.files?.[0] ?? null)
                              }
                              className="hidden"
                            />
                            <label
                              htmlFor={`lesson-video-${index}`}
                              className="inline-flex cursor-pointer items-center rounded-full border border-primary/30 px-4 py-2 text-xs font-semibold text-primary"
                            >
                              Select Video File (.mp4)
                            </label>
                            {lesson.videoName ? (
                              <span className="text-xs text-muted-foreground">
                                {lesson.videoName}
                              </span>
                            ) : (
                              <span className="rounded-md bg-destructive/10 px-2 py-1 text-[11px] font-semibold text-destructive">
                                Video Required
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 rounded-full border border-primary/30 px-4 py-2 text-sm font-semibold text-primary"
                      onClick={addCourseLesson}
                    >
                      <PlusCircle className="h-4 w-4" /> Add Lesson
                    </button>
                  </div>
                </AdminFormField>
                <AdminFormField label="Description" className="md:col-span-2">
                  <textarea
                    name="description"
                    required
                    value={courseForm.description}
                    onChange={(event) =>
                      setCourseForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Description"
                    className={ADMIN_TEXTAREA_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Duration">
                  <input
                    name="duration"
                    required
                    value={courseForm.duration}
                    onChange={(event) =>
                      setCourseForm((prev) => ({ ...prev, duration: event.target.value }))
                    }
                    placeholder="8 weeks"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Price">
                  <input
                    name="price"
                    required
                    value={courseForm.price}
                    onChange={(event) =>
                      setCourseForm((prev) => ({ ...prev, price: event.target.value }))
                    }
                    placeholder="Free"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Rating">
                  <input
                    name="rating"
                    type="number"
                    min={1}
                    max={5}
                    step={0.1}
                    value={courseForm.rating}
                    onChange={(event) =>
                      setCourseForm((prev) => ({
                        ...prev,
                        rating: Number(event.target.value) || 1,
                      }))
                    }
                    placeholder="4.8"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Cover Image" className="md:col-span-2">
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    className="block h-12 w-full rounded-full border border-border bg-input px-4 py-3 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
                  />
                </AdminFormField>
                <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
                  <button className="sia-button-primary">
                    {editingCourseId ? "Update Course" : "Save Course"}
                  </button>
                  {editingCourseId ? (
                    <button
                      type="button"
                      className="sia-button-outline"
                      onClick={resetCourseEditor}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>
              </form>
              {courses.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Managed Courses
                  </p>
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            course.imageDataUrl || course.imageUrl || makeFallbackImage("Course")
                          }
                          alt={course.title}
                          className="h-16 w-24 rounded-lg border border-border object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{course.title}</p>
                          <p className="text-xs text-muted-foreground">{course.price}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 text-primary"
                          onClick={() => editCourse(course)}
                          aria-label={`Edit ${course.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 text-destructive"
                          onClick={() => deleteCourse(course.id)}
                          aria-label={`Delete ${course.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          )}

          {activeTab === "webinars" && (
            <article className="sia-card space-y-6">
              <h2 className="sia-h3">{editingWebinarId ? "Edit Webinar" : "Add Webinar"}</h2>
              <form
                className="grid gap-4 md:grid-cols-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const imageDataUrl = await fileToDataUrl((data.get("image") as File) || null);
                  const next: ManagedWebinar = {
                    id: editingWebinarId ?? crypto.randomUUID(),
                    title: webinarForm.title,
                    date: webinarForm.date,
                    description: webinarForm.description,
                    link: webinarForm.link,
                    price: webinarForm.price,
                    imageDataUrl,
                  };
                  const updated = editingWebinarId
                    ? webinars.map((item) =>
                        item.id === editingWebinarId
                          ? {
                              ...item,
                              ...next,
                              imageDataUrl: imageDataUrl || item.imageDataUrl,
                            }
                          : item,
                      )
                    : [...webinars, next];
                  setWebinars(updated);
                  saveManagedWebinars(updated);
                  window.dispatchEvent(new Event("sia-content-updated"));
                  resetWebinarEditor();
                  handlePostSave();
                }}
              >
                <AdminFormField label="Title" className="md:col-span-2">
                  <input
                    name="title"
                    required
                    value={webinarForm.title}
                    onChange={(event) =>
                      setWebinarForm((prev) => ({ ...prev, title: event.target.value }))
                    }
                    placeholder="Webinar title"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Date">
                  <input
                    name="date"
                    required
                    value={webinarForm.date}
                    onChange={(event) =>
                      setWebinarForm((prev) => ({ ...prev, date: event.target.value }))
                    }
                    placeholder="Apr 22, 2026"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Price">
                  <input
                    name="price"
                    required
                    value={webinarForm.price}
                    onChange={(event) =>
                      setWebinarForm((prev) => ({ ...prev, price: event.target.value }))
                    }
                    placeholder="FREE"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Description" className="md:col-span-2">
                  <textarea
                    name="description"
                    required
                    value={webinarForm.description}
                    onChange={(event) =>
                      setWebinarForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Description"
                    className={ADMIN_TEXTAREA_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Join Link" className="md:col-span-2">
                  <input
                    name="link"
                    value={webinarForm.link}
                    onChange={(event) =>
                      setWebinarForm((prev) => ({ ...prev, link: event.target.value }))
                    }
                    placeholder="https://..."
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Cover Image" className="md:col-span-2">
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    className="block h-12 w-full rounded-full border border-border bg-input px-4 py-3 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
                  />
                </AdminFormField>
                <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
                  <button className="sia-button-primary">
                    {editingWebinarId ? "Update Webinar" : "Save Webinar"}
                  </button>
                  {editingWebinarId ? (
                    <button
                      type="button"
                      className="sia-button-outline"
                      onClick={resetWebinarEditor}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>
              </form>
              {webinars.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Managed Webinars
                  </p>
                  {webinars.map((webinar) => (
                    <div
                      key={webinar.id}
                      className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            webinar.imageDataUrl || webinar.imageUrl || makeFallbackImage("Webinar")
                          }
                          alt={webinar.title}
                          className="h-16 w-24 rounded-lg border border-border object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{webinar.title}</p>
                          <p className="text-xs text-muted-foreground">{webinar.price || "$19"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 text-primary"
                          onClick={() => editWebinar(webinar)}
                          aria-label={`Edit ${webinar.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 text-destructive"
                          onClick={() => deleteWebinar(webinar.id)}
                          aria-label={`Delete ${webinar.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          )}

          {activeTab === "retreats" && (
            <article className="sia-card space-y-5">
              <h2 className="sia-h3">{editingRetreatId ? "Edit Retreat" : "Add Retreat"}</h2>
              <form
                className="grid gap-3 md:grid-cols-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const imageDataUrl = await fileToDataUrl((data.get("image") as File) || null);
                  const next: ManagedRetreat = {
                    id: editingRetreatId ?? crypto.randomUUID(),
                    title: retreatForm.title,
                    date: retreatForm.date,
                    location: retreatForm.location,
                    description: retreatForm.description,
                    price: retreatForm.price,
                    imageDataUrl,
                  };
                  const updated = editingRetreatId
                    ? retreats.map((item) =>
                        item.id === editingRetreatId
                          ? {
                              ...item,
                              ...next,
                              imageDataUrl: imageDataUrl || item.imageDataUrl,
                            }
                          : item,
                      )
                    : [...retreats, next];
                  setRetreats(updated);
                  saveManagedRetreats(updated);
                  window.dispatchEvent(new Event("sia-content-updated"));
                  resetRetreatEditor();
                  handlePostSave();
                }}
              >
                <input
                  name="title"
                  required
                  value={retreatForm.title}
                  onChange={(event) =>
                    setRetreatForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="Retreat title"
                  className="h-11 rounded-xl border border-input px-3 md:col-span-2"
                />
                <input
                  name="date"
                  required
                  value={retreatForm.date}
                  onChange={(event) =>
                    setRetreatForm((prev) => ({ ...prev, date: event.target.value }))
                  }
                  placeholder="Date"
                  className="h-11 rounded-xl border border-input px-3"
                />
                <input
                  name="location"
                  required
                  value={retreatForm.location}
                  onChange={(event) =>
                    setRetreatForm((prev) => ({ ...prev, location: event.target.value }))
                  }
                  placeholder="Location"
                  className="h-11 rounded-xl border border-input px-3"
                />
                <input
                  name="price"
                  required
                  value={retreatForm.price}
                  onChange={(event) =>
                    setRetreatForm((prev) => ({ ...prev, price: event.target.value }))
                  }
                  placeholder="Price"
                  className="h-11 rounded-xl border border-input px-3"
                />
                <input
                  name="image"
                  type="file"
                  accept="image/*"
                  className="h-11 rounded-xl border border-input px-3 py-2"
                />
                <textarea
                  name="description"
                  required
                  value={retreatForm.description}
                  onChange={(event) =>
                    setRetreatForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  placeholder="Description"
                  className="min-h-28 rounded-xl border border-input px-3 py-2 md:col-span-2"
                />
                <div className="flex flex-wrap gap-2 md:col-span-2">
                  <button className="sia-button-primary">
                    {editingRetreatId ? "Update Retreat" : "Save Retreat"}
                  </button>
                  {editingRetreatId ? (
                    <button
                      type="button"
                      className="sia-button-outline"
                      onClick={resetRetreatEditor}
                    >
                      Cancel Edit
                    </button>
                  ) : null}
                </div>
              </form>
              {retreats.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Managed Retreats
                  </p>
                  {retreats.map((retreat) => (
                    <div
                      key={retreat.id}
                      className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            retreat.imageDataUrl || retreat.imageUrl || makeFallbackImage("Retreat")
                          }
                          alt={retreat.title}
                          className="h-16 w-24 rounded-lg border border-border object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{retreat.title}</p>
                          <p className="text-xs text-muted-foreground">{retreat.price}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 text-primary"
                          onClick={() => editRetreat(retreat)}
                          aria-label={`Edit ${retreat.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 text-destructive"
                          onClick={() => deleteRetreat(retreat.id)}
                          aria-label={`Delete ${retreat.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          )}

          {activeTab === "blogs" && (
            <article className="sia-card space-y-6">
              <h2 className="sia-h3">{editingBlogSlug ? "Edit Blog Post" : "Add Blog Post"}</h2>
              <form
                className="grid gap-4 md:grid-cols-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const imageDataUrl = await fileToDataUrl((data.get("image") as File) || null);
                  const next: ManagedBlog = {
                    slug: editingBlogSlug ?? toSlug(blogForm.title),
                    category: blogForm.category,
                    title: blogForm.title,
                    excerpt: blogForm.excerpt,
                    author: blogForm.author,
                    date: new Date().toLocaleDateString(),
                    readTime: blogForm.readTime,
                    imageDataUrl,
                    body: blogForm.content
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean),
                  };
                  const updated = editingBlogSlug
                    ? blogs.map((item) =>
                        item.slug === editingBlogSlug
                          ? {
                              ...item,
                              ...next,
                              imageDataUrl: imageDataUrl || item.imageDataUrl,
                            }
                          : item,
                      )
                    : [...blogs, next];
                  setBlogs(updated);
                  saveManagedBlogs(updated);
                  window.dispatchEvent(new Event("sia-content-updated"));
                  resetBlogEditor();
                  handlePostSave();
                }}
              >
                <AdminFormField label="Title" className="md:col-span-2">
                  <input
                    name="title"
                    required
                    value={blogForm.title}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, title: event.target.value }))
                    }
                    placeholder="Post title"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Slug">
                  <input
                    value={blogSlugPreview}
                    readOnly
                    className={`${ADMIN_INPUT_CLASS} cursor-not-allowed opacity-80`}
                  />
                </AdminFormField>
                <AdminFormField label="Category">
                  <input
                    name="category"
                    required
                    value={blogForm.category}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, category: event.target.value }))
                    }
                    placeholder="Spirituality"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Excerpt" className="md:col-span-2">
                  <textarea
                    name="excerpt"
                    required
                    value={blogForm.excerpt}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, excerpt: event.target.value }))
                    }
                    placeholder="Short description"
                    className={ADMIN_TEXTAREA_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Post Body Content" className="md:col-span-2">
                  <textarea
                    name="content"
                    required
                    value={blogForm.content}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, content: event.target.value }))
                    }
                    placeholder="Write blog content"
                    className="min-h-44 w-full rounded-3xl border border-border bg-input px-4 py-3 text-foreground placeholder:text-muted-foreground"
                  />
                </AdminFormField>
                <AdminFormField label="Author">
                  <input
                    name="author"
                    value={blogForm.author}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, author: event.target.value }))
                    }
                    placeholder="Author name"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Read Time">
                  <input
                    name="readTime"
                    value={blogForm.readTime}
                    onChange={(event) =>
                      setBlogForm((prev) => ({ ...prev, readTime: event.target.value }))
                    }
                    placeholder="5 min read"
                    className={ADMIN_INPUT_CLASS}
                  />
                </AdminFormField>
                <AdminFormField label="Date">
                  <input
                    value={blogDatePreview}
                    readOnly
                    className={`${ADMIN_INPUT_CLASS} cursor-not-allowed opacity-80`}
                  />
                </AdminFormField>
                <AdminFormField label="Cover Image">
                  <input
                    name="image"
                    type="file"
                    accept="image/*"
                    className="block h-12 w-full rounded-full border border-border bg-input px-4 py-3 text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-primary"
                  />
                </AdminFormField>
                <div className="flex flex-wrap justify-end gap-2 md:col-span-2">
                  <button className="sia-button-primary">
                    {editingBlogSlug ? "Update Blog" : "Save Blog"}
                  </button>
                  {editingBlogSlug ? (
                    <button type="button" className="sia-button-outline" onClick={resetBlogEditor}>
                      Cancel Edit
                    </button>
                  ) : null}
                </div>
              </form>
              {blogs.length > 0 ? (
                <div className="space-y-2 border-t border-border pt-4">
                  <p className="text-xs uppercase tracking-[0.06em] text-muted-foreground">
                    Managed Blogs
                  </p>
                  {blogs.map((blog) => (
                    <div
                      key={blog.slug}
                      className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={blog.imageDataUrl || blog.imageUrl || makeFallbackImage("Blog")}
                          alt={blog.title}
                          className="h-16 w-24 rounded-lg border border-border object-cover"
                        />
                        <div>
                          <p className="text-sm font-semibold text-foreground">{blog.title}</p>
                          <p className="text-xs text-muted-foreground">{blog.category}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/40 text-primary"
                          onClick={() => editBlog(blog)}
                          aria-label={`Edit ${blog.title}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-destructive/40 text-destructive"
                          onClick={() => deleteBlog(blog.slug)}
                          aria-label={`Delete ${blog.title}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          )}

          {activeTab === "coupons" && (
            <article className="sia-card space-y-5">
              <h2 className="sia-h3">Generate Coupon</h2>
              <form
                className="grid gap-3 md:grid-cols-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const next: Coupon = {
                    code: String(data.get("code") ?? "").toUpperCase(),
                    discount: Number(data.get("discount") ?? 0),
                    type: String(data.get("type") ?? "percent") === "fixed" ? "fixed" : "percent",
                  };
                  const updated = [...coupons.filter((item) => item.code !== next.code), next];
                  setCoupons(updated);
                  saveCoupons(updated);
                  window.dispatchEvent(new Event("sia-content-updated"));
                  handlePostSave();
                }}
              >
                <input
                  name="code"
                  required
                  placeholder="Code e.g. SIA20"
                  className="h-11 rounded-xl border border-input px-3"
                />
                <input
                  name="discount"
                  required
                  type="number"
                  min={1}
                  placeholder="Discount value"
                  className="h-11 rounded-xl border border-input px-3"
                />
                <select name="type" className="h-11 rounded-xl border border-input px-3">
                  <option value="percent">Percentage</option>
                  <option value="fixed">Fixed amount</option>
                </select>
                <button className="sia-button-primary">Save Coupon</button>
              </form>
              <div className="grid gap-2">
                {coupons.map((coupon) => (
                  <div
                    key={coupon.code}
                    className="flex items-center justify-between rounded-xl border border-border p-3 text-sm"
                  >
                    <span className="font-semibold text-primary">{coupon.code}</span>
                    <span className="text-muted-foreground">
                      {coupon.type === "percent"
                        ? `${coupon.discount}% OFF`
                        : `$${coupon.discount} OFF`}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          )}

          {activeTab === "inquiries" && (
            <article className="sia-card space-y-5">
              <h2 className="sia-h3">Retreat Form Inquiries</h2>
              {inquiries.length === 0 ? (
                <p className="text-sm text-muted-foreground">No retreat inquiries submitted yet.</p>
              ) : (
                <div className="grid gap-3">
                  {inquiries
                    .slice()
                    .reverse()
                    .map((lead) => (
                      <div key={lead.id} className="rounded-xl border border-border p-4 text-sm">
                        <p className="font-semibold text-primary">{lead.fullName}</p>
                        <p className="text-muted-foreground">
                          {lead.email} · {lead.phone}
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          Retreat: {lead.preferredRetreat} · Participants: {lead.participants}
                        </p>
                        <p className="mt-2 text-foreground/90">{lead.message}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          Submitted: {new Date(lead.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </article>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
