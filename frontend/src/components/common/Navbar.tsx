import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, LogIn, Menu, ShoppingCart, X } from "lucide-react";
import satsungLogo from "@/assets/satsung-logo.jpg";
import { useCart } from "@/components/common/CartContext";
import { navLinks } from "@/utils/constants";

const navWithDropdowns = [
  {
    label: "SIA",
    to: "/sia",
    children: [
      { label: "SIA Overview", to: "/sia" },
      { label: "About", to: "/about" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    label: "Events",
    to: "/events",
    children: [
      { label: "All Events", to: "/events" },
      { label: "Free Satsang", to: "/events?type=free-satsang" },
      { label: "Webinars", to: "/events?type=webinars" },
      { label: "Retreats", to: "/events?type=retreats" },
    ],
  },
  {
    label: "Courses",
    to: "/courses",
    children: [
      { label: "All Courses", to: "/courses" },
      { label: "Practices", to: "/courses?category=practices" },
      { label: "Scriptures", to: "/courses?category=scriptures" },
    ],
  },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const [compact, setCompact] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  // Controls which desktop dropdown is visible (handles hover and keyboard tabs)
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const location = useLocation();
  const { itemCount } = useCart();

  useEffect(() => {
    const syncUser = () => setIsLoggedIn(Boolean(window.localStorage.getItem("sia-user")));
    syncUser();
    window.addEventListener("storage", syncUser);
    window.addEventListener("sia-auth-updated", syncUser as EventListener);
    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener("sia-auth-updated", syncUser as EventListener);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setOpenMobileGroup(null);
    setActiveDropdown(null);
  }, [location.pathname]);

  return (
    <header
      className={`glass-nav fixed inset-x-0 top-0 z-50 border-b border-border/40 transition-all duration-300 ${
        compact ? "h-[68px]" : "h-[88px]"
      }`}
    >
      <div className="sia-container flex h-full items-center justify-between gap-3 md:gap-6 lg:gap-10">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="SIA Home">
          <img
            src={satsungLogo}
            alt="Shifting Into Awareness logo"
            className="h-10 w-10 rounded-full border border-gold/70 object-cover md:h-11 md:w-11"
          />
          <div className="hidden xl:block">
            <p className="text-xs font-semibold uppercase tracking-[0.11em] text-muted-foreground">
              Shifting Into Awareness
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden flex-1 items-center justify-center gap-8 xl:flex"
          aria-label="Main navigation"
        >
          {navLinks.map((link) => {
            const hasDropdown = navWithDropdowns.find((item) => item.to === link.to);
            const active =
              location.pathname === link.to ||
              (link.to !== "/" && location.pathname.startsWith(link.to));

            if (hasDropdown) {
              const isDropdownOpen = activeDropdown === link.to;

              return (
                <div
                  key={link.to}
                  className="relative py-4"
                  onMouseEnter={() => setActiveDropdown(link.to)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <div className="flex items-center gap-1 text-sm font-semibold text-foreground/90 transition-colors hover:text-primary">
                    <NavLink 
                      to={link.to}
                      onFocus={() => setActiveDropdown(link.to)}
                    >
                      {link.label}
                    </NavLink>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`} />
                  </div>

                  {/* Dropdown Container Menu with an invisible bridge */}
                  <div
                    className={`absolute left-1/2 top-full z-30 w-56 -translate-x-1/2 rounded-xl border border-border bg-card p-2 shadow-lg transition-all duration-200 ${
                      isDropdownOpen 
                        ? "pointer-events-auto opacity-100 translate-y-0" 
                        : "pointer-events-none opacity-0 -translate-y-2"
                    }`}
                  >
                    {hasDropdown.children.map((child, childIdx) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        className="block rounded-lg px-3 py-2 text-sm font-medium text-foreground/85 transition hover:bg-accent hover:text-primary"
                        onBlur={() => {
                          // Close dropdown if this is the last child item losing keyboard tab focus
                          if (childIdx === hasDropdown.children.length - 1) {
                            setActiveDropdown(null);
                          }
                        }}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>

                  {active && <span className="absolute bottom-2 left-0 h-0.5 w-full bg-primary" />}
                </div>
              );
            }

            return (
              <NavLink
                key={link.to}
                to={link.to}
                className="relative py-4 text-sm font-semibold text-foreground/90 transition-colors hover:text-primary"
                onFocus={() => setActiveDropdown(null)}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="active-nav"
                    className="absolute bottom-2 left-0 h-0.5 w-full bg-primary"
                    transition={{ type: "spring", stiffness: 360, damping: 30 }}
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2 md:gap-3">
          <Link
            to="/login"
            className="hidden h-11 items-center gap-2 rounded-full border border-primary/30 px-5 text-sm font-semibold text-primary transition hover:bg-accent md:inline-flex"
            aria-label={isLoggedIn ? "Logged in" : "Login"}
          >
            <LogIn className="h-4 w-4" />
            {isLoggedIn ? "My Account" : "Login"}
          </Link>
          <Link
            to="/cart"
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-primary/30 bg-card text-primary transition hover:border-primary md:min-h-12 md:min-w-12"
            aria-label="View cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 ? (
              <span className="absolute -right-1 -top-1 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-primary-foreground">
                {itemCount}
              </span>
            ) : null}
          </Link>
          <button
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground xl:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute inset-x-0 top-full z-[70] min-h-[calc(100dvh-88px)] max-h-[calc(100dvh-88px)] overflow-y-auto border-t border-border bg-background px-6 pb-10 pt-6 xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mx-auto w-full max-w-lg space-y-4">
              {navLinks.map((link, index) => {
                const hasDropdown = navWithDropdowns.find((item) => item.to === link.to);

                if (!hasDropdown) {
                  return (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.07 }}
                    >
                      <Link
                        to={link.to}
                        className="block rounded-xl border border-border bg-card px-4 py-3 font-display text-2xl text-primary"
                        onClick={() => setOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </motion.div>
                  );
                }

                const expanded = openMobileGroup === hasDropdown.to;
                return (
                  <motion.div
                    key={link.to}
                    className="rounded-xl border border-border bg-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07 }}
                  >
                    <div className="flex items-center justify-between px-4 py-3">
                      <Link
                        to={link.to}
                        className="font-display text-2xl text-primary"
                        onClick={() => setOpen(false)}
                      >
                        {link.label}
                      </Link>
                      <button
                        type="button"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-primary"
                        onClick={() => setOpenMobileGroup(expanded ? null : hasDropdown.to)}
                        aria-label={`Toggle ${link.label} submenu`}
                      >
                        <ChevronDown
                          className={`h-5 w-5 transition-transform ${expanded ? "rotate-180" : ""}`}
                        />
                      </button>
                    </div>
                    {expanded && (
                      <div className="space-y-1 border-t border-border p-2">
                        {hasDropdown.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            className="block rounded-lg px-3 py-2 text-base font-semibold text-foreground/85 transition hover:bg-accent hover:text-primary"
                            onClick={() => setOpen(false)}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
            <div className="mx-auto mt-7 flex w-full max-w-lg items-center gap-3">
              <Link
                to="/login"
                className="sia-button-outline flex-1 text-center"
                onClick={() => setOpen(false)}
              >
                Login
              </Link>
              <Link 
                to="/cart" 
                className="sia-button-primary flex-1 text-center" 
                onClick={() => setOpen(false)}
              >
                Cart
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}