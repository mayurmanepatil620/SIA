import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, Phone, Send, Youtube } from "lucide-react";
import satsungLogo from "@/assets/satsung-logo.jpg";

const links = [
  { label: "Home", to: "/" },
  { label: "SIA", to: "/sia" },
  { label: "Events", to: "/events" },
  { label: "Courses", to: "/courses" },
  { label: "About", to: "/about" },
  { label: "Blog", to: "/blog" },
  { label: "Contact", to: "/contact" },
];

const socials = [
  { label: "Instagram", icon: Instagram },
  { label: "YouTube", icon: Youtube },
  { label: "Facebook", icon: Facebook },
  { label: "WhatsApp", icon: Send },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#1C0F24] text-white">
      {/* Subtle Lotus Background Watermark on Right Side */}
      <div className="pointer-events-none absolute right-[2%] bottom-[10%] opacity-[0.03] select-none text-[#C29B62] hidden lg:block">
        <svg className="w-80 h-80 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="1">
          <path d="M12 22C12 22 17 17 19 13C21 9 19 5 16 5C14 5 12 8 12 8C12 8 10 5 8 5C5 5 3 9 5 13C7 17 12 22 12 22Z" />
          <path d="M12 22C12 22 15 15 15 11C15 7 13 4 12 4C11 4 9 7 9 11C9 15 12 22 12 22Z" />
          <path d="M6 12C3.5 12 2 10 2 8C2 6 4.5 6 6 8C7.5 10 6 12 6 12Z" />
          <path d="M18 12C20.5 12 22 10 22 8C22 6 19.5 6 18 8C16.5 10 18 12 18 12Z" />
        </svg>
      </div>

      <div className="sia-container py-16 md:py-20 relative z-10">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-[1.4fr_0.7fr_1fr_1.1fr]">
          
          {/* Column 1: Identity & Quote */}
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="p-1 rounded-2xl bg-[#291734] border border-white/5 shadow-inner">
                <img
                  src={satsungLogo}
                  alt="Shifting Into Awareness Logo"
                  className="h-14 w-14 rounded-[14px] object-cover"
                />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C29B62] leading-tight">
                  Pure
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C29B62] leading-tight">
                  Awareness
                </p>
              </div>
            </div>
            
            {/* Elegant Serif Italic Quote */}
            <h3 className="font-serif italic text-[26px] md:text-[32px] font-normal leading-[1.25] text-white max-w-md tracking-wide">
              "The shift sought outside is already complete within."
            </h3>
            
            <p className="max-w-sm text-sm text-white/50 font-normal leading-relaxed">
              A global sanctuary for sincere seekers. We offer the inner science of awakening
              through live satsangs, scriptural reflections, and immersive retreats.
            </p>
            
            {/* Social Icons Outlined Variant */}
            <div className="flex flex-wrap gap-2.5 pt-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href="#"
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] text-white/60 transition duration-300 hover:-translate-y-0.5 hover:border-white/30 hover:text-white"
                >
                  <social.icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C29B62]">
              Navigation
            </h4>
            <ul className="mt-7 space-y-3.5">
              {links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm font-medium text-white/60 transition duration-200 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Sanctuary Information */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C29B62]">
              Sanctuary Info
            </h4>
            <div className="mt-7 space-y-5">
              
              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.03] border border-white/5 shadow-sm text-white/60">
                  <Mail className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40 leading-none mb-1">
                    Email Us
                  </p>
                  <p className="text-sm font-semibold text-white/90">hello@sia.org</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.03] border border-white/5 shadow-sm text-white/60">
                  <Phone className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40 leading-none mb-1">
                    WhatsApp
                  </p>
                  <p className="text-sm font-semibold text-white/90">+91 98765 43210</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.03] border border-white/5 shadow-sm text-white/60">
                  <MapPin className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-white/40 leading-none mb-1">
                    Location
                  </p>
                  <p className="text-sm font-semibold text-white/90">
                    Pune, Maharashtra, India
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Column 4: Newsletter Subscription Field */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C29B62]">
              Journal Subscription
            </h4>
            <p className="mt-7 text-sm font-normal leading-relaxed text-white/60 max-w-xs">
              Join 5,000+ seekers. Receive monthly wisdom reflections and satsang invitations
              directly.
            </p>
            
            {/* Input pill field box matching screenshot shape & color scheme */}
            <form className="mt-6 flex items-center rounded-xl border border-white/10 bg-white/[0.02] p-1.5 focus-within:border-white/20 transition-all">
              <input
                type="email"
                placeholder="The seeker's email"
                className="h-10 w-full bg-transparent pl-3 text-xs text-white placeholder:text-white/30 focus:outline-none"
              />
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#C29B62] text-[#1C0F24] transition duration-300 hover:bg-[#b08b54] active:scale-95"
                aria-label="Submit email"
              >
                <Send className="h-3.5 w-3.5 transform rotate-0" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Legal Credits Alignment */}
        <div className="mt-8 flex flex-col justify-between gap-4 text-[10px] font-medium uppercase tracking-[0.15em] text-white/40 lg:flex-row lg:items-center">
          <p className="normal-case tracking-normal text-white/30 text-xs font-normal">
            © {new Date().getFullYear()} Shifting Into Awareness. Built for the evolution of consciousness.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#" className="hover:text-white transition duration-200">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-white transition duration-200">
              Terms of Use
            </a>
            <a href="#" className="hover:text-white transition duration-200">
              Cancellation & Refund Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}