import React, { useId, useState } from "react";
import {
  MapPin,
  Camera,
  ArrowRight,
  ShieldCheck,
  Images,
  CalendarCheck,
  Wallet,
} from "lucide-react";
import { useCategories } from "@/hooks/usePixoraData";
import Reveal from "./Reveal";
import AnimatedSelect from "@/components/animations/AnimatedSelect";

interface HeroProps {
  onSearchSubmit: (searchParams: {
    category: string;
    location: string;
  }) => void;
}

const DEFAULT_CATEGORY_NAMES = [
  "Photography",
  "Videography",
  "Cinematography",
  "Event Coverage",
];

const POPULAR_TAGS = [
  "Photography",
  "Videography",
  "Cinematography",
  "Video Editing",
];

// Descriptions of how Pixora works today (see FAQ / booking flow), not statistics.
const HIGHLIGHTS = [
  { icon: ShieldCheck, label: "Verified creators" },
  { icon: Images, label: "Portfolio-first discovery" },
  { icon: CalendarCheck, label: "Direct booking requests" },
  { icon: Wallet, label: "Pay providers directly" },
];

const HeroPage = ({ onSearchSubmit }: HeroProps) => {
  const { categories } = useCategories();
  const [selectedCategory, setSelectedCategory] = useState("");
  const [location, setLocation] = useState("");
  const uid = useId();

  const categoryOptions =
    categories.length > 0 ? categories.map((c) => c.name) : DEFAULT_CATEGORY_NAMES;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit({ category: selectedCategory, location });

    setTimeout(() => {
      const exploreSection = document.getElementById("explore");
      if (exploreSection) {
        exploreSection.scrollIntoView({ behavior: "smooth" });
      } else {
        console.warn("Element with id 'explore' not found in the DOM yet.");
      }
    }, 50);
  };

  return (
    <section className="relative flex min-h-[92vh] flex-col justify-center px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="relative z-10 mx-auto w-full max-w-7xl text-center">
        <Reveal delay={0}>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-pixora-card/60 px-4 py-1.5 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-pixora-gold motion-safe:animate-pulse" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-300 sm:text-xs">
              Where Vision Becomes Visual
            </span>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <h1 className="mx-auto mb-6 max-w-5xl text-4xl font-extrabold leading-[1.08] tracking-tight drop-shadow-[0_2px_24px_rgba(0,0,0,0.6)] sm:text-6xl lg:text-7xl">
            Discover and book{" "}
            <span className="bg-gradient-to-r from-white via-gray-200 to-pixora-gold bg-clip-text text-transparent">
              professional visual creators
            </span>
          </h1>
        </Reveal>

        <Reveal delay={200}>
          <p className="mx-auto mb-10 max-w-2xl px-2 text-base font-light leading-relaxed text-gray-300 sm:text-lg lg:text-xl">
            Browse portfolios, compare services and send booking requests to
            photographers, videographers, cinematographers, editors and event
            crews, all in one place.
          </p>
        </Reveal>

        <Reveal delay={300}>
          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-pixora-card/70 p-3 shadow-2xl shadow-black/40 backdrop-blur-xl transition-colors duration-300 hover:border-pixora-gold/40 sm:p-4">
            <form
              onSubmit={handleSearch}
              role="search"
              className="flex flex-col items-stretch gap-3 md:flex-row md:items-center"
            >
              <div className="flex w-full items-center rounded-xl border border-pixora-border bg-black/50 px-3 py-2.5 text-left transition-colors focus-within:border-pixora-gold/60 hover:border-gray-500 md:w-1/3">
                <Camera className="mr-3 h-5 w-5 shrink-0 text-pixora-gold" />
                <div className="w-full">
                  <label
                    htmlFor={`${uid}-service`}
                    className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400"
                  >
                    Service
                  </label>
                  <AnimatedSelect
                    value={selectedCategory}
                    onChange={setSelectedCategory}
                    label="Service category"
                    className="w-full"
                    triggerClassName="cursor-pointer bg-transparent py-1 text-sm text-white"
                    options={[
                      { value: "", label: "All Visual Services" },
                      ...categoryOptions.map((catName) => ({ value: catName, label: catName })),
                    ]}
                  />
                </div>
              </div>

              <div className="flex w-full items-center rounded-xl border border-pixora-border bg-black/50 px-3 py-2.5 transition-colors focus-within:border-pixora-gold/60 hover:border-gray-500 md:w-1/3">
                <MapPin className="mr-3 h-5 w-5 shrink-0 text-pixora-gold" />
                <div className="w-full text-left">
                  <label
                    htmlFor={`${uid}-location`}
                    className="block text-[10px] font-semibold uppercase tracking-wider text-gray-400"
                  >
                    Location / Area
                  </label>
                  <input
                    id={`${uid}-location`}
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Lekki, Lagos"
                    className="w-full bg-transparent text-sm text-white placeholder:text-gray-500 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="group flex w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-pixora-gold px-6 py-4 font-semibold text-black shadow-lg shadow-pixora-gold/10 transition-all duration-300 hover:bg-pixora-goldHover motion-safe:hover:scale-[1.02] motion-safe:active:scale-[0.98] md:w-auto"
              >
                <span>Explore Talent</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5 motion-reduce:transition-none" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 border-t border-white/10 pt-3 sm:gap-2">
              <span className="mr-1 text-xs text-gray-400">Popular:</span>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(tag);
                    onSearchSubmit({ category: tag, location });
                  }}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs transition-all duration-200 ${
                    selectedCategory === tag
                      ? "border-pixora-gold/40 bg-pixora-gold/20 text-pixora-gold"
                      : "border-transparent bg-black/40 text-gray-300 hover:bg-black/70 hover:text-white"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal delay={400}>
          <div className="mt-8 flex justify-center">
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 text-sm font-medium text-gray-300 underline-offset-4 transition-colors hover:text-pixora-gold hover:underline"
            >
              See how Pixora works
              <ArrowRight className="h-4 w-4 rotate-90" />
            </a>
          </div>
        </Reveal>

        <Reveal delay={500}>
          <ul className="mx-auto mt-12 grid max-w-4xl grid-cols-2 gap-3 border-t border-white/10 pt-8 sm:mt-14 md:grid-cols-4">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/5 bg-black/30 px-3 py-3 text-xs font-medium text-gray-200 backdrop-blur-sm transition-colors duration-300 hover:border-pixora-gold/30 sm:text-sm"
              >
                <Icon className="h-4 w-4 shrink-0 text-pixora-gold" />
                {label}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
};

export default HeroPage;
