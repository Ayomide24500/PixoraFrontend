import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

/* -------------------------------------------------------------------------- */
/*  Visual elements (inline SVG / divs, all tinted with the pixora-gold token) */
/* -------------------------------------------------------------------------- */

const svgBase = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinejoin: "round" as const,
  strokeLinecap: "round" as const,
};

const CameraObj = () => (
  <svg viewBox="0 0 120 90" className="h-auto w-full" {...svgBase}>
    <path
      d="M14 26h20l6-10h40l6 10h20a6 6 0 0 1 6 6v44a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6z"
      fill="currentColor"
      fillOpacity=".08"
    />
    <circle cx="60" cy="52" r="22" fill="currentColor" fillOpacity=".1" />
    <circle cx="60" cy="52" r="14" />
    <circle cx="60" cy="52" r="5" fill="currentColor" fillOpacity=".55" />
    <rect x="16" y="32" width="14" height="6" rx="2" />
    <circle cx="98" cy="37" r="3" fill="currentColor" />
  </svg>
);

const LensObj = () => (
  <svg viewBox="0 0 100 100" className="h-auto w-full" {...svgBase}>
    <circle cx="50" cy="50" r="46" fill="currentColor" fillOpacity=".06" />
    <circle cx="50" cy="50" r="34" />
    <circle cx="50" cy="50" r="22" fill="currentColor" fillOpacity=".08" />
    <circle cx="50" cy="50" r="9" fill="currentColor" fillOpacity=".5" />
    <path d="M50 4v8M50 88v8M4 50h8M88 50h8" />
    <path d="M36 34a20 20 0 0 1 14-6" strokeWidth="3" />
  </svg>
);

const ApertureObj = () => (
  <svg viewBox="0 0 100 100" className="h-auto w-full" {...svgBase}>
    <circle cx="50" cy="50" r="46" />
    <polygon points="50,18 77,34 77,66 50,82 23,66 23,34" />
    <path d="M50 18L23 66M77 34L23 34M77 66L50 18M50 82L77 34M23 66L77 66" opacity=".6" />
  </svg>
);

const FilmStripObj = () => (
  <svg viewBox="0 0 160 60" className="h-auto w-full" {...svgBase}>
    <rect x="2" y="2" width="156" height="56" rx="5" fill="currentColor" fillOpacity=".07" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <g key={i}>
        <rect x={10 + i * 19} y="6" width="9" height="6" rx="1.5" />
        <rect x={10 + i * 19} y="48" width="9" height="6" rx="1.5" />
      </g>
    ))}
    <rect x="12" y="18" width="40" height="24" rx="2" />
    <rect x="60" y="18" width="40" height="24" rx="2" />
    <rect x="108" y="18" width="40" height="24" rx="2" />
  </svg>
);

const ClapperObj = () => (
  <svg viewBox="0 0 120 100" className="h-auto w-full" {...svgBase}>
    <rect x="8" y="36" width="104" height="60" rx="5" fill="currentColor" fillOpacity=".07" />
    <path d="M8 36l8-22 100 -4 -4 26" />
    <path d="M26 12l-8 24M50 11l-8 24M74 10l-8 24M98 8l-8 24" />
    <path d="M22 56h50M22 70h34" />
    <circle cx="94" cy="68" r="10" />
  </svg>
);

const CubeObj = () => (
  <svg viewBox="0 0 100 100" className="h-auto w-full" {...svgBase}>
    <polygon points="50,6 90,28 90,72 50,94 10,72 10,28" fill="currentColor" fillOpacity=".05" />
    <path d="M10 28l40 22 40-22M50 50v44" />
  </svg>
);

const RingObj = () => (
  <svg viewBox="0 0 100 100" className="h-auto w-full" {...svgBase}>
    <circle cx="50" cy="50" r="44" strokeDasharray="3 8" />
    <circle cx="50" cy="50" r="30" />
    <circle cx="50" cy="6" r="3.5" fill="currentColor" />
  </svg>
);

const TriangleObj = () => (
  <svg viewBox="0 0 100 100" className="h-auto w-full" {...svgBase}>
    <polygon points="50,10 92,86 8,86" fill="currentColor" fillOpacity=".05" />
    <polygon points="50,34 72,74 28,74" opacity=".6" />
  </svg>
);

/** Abstract portfolio preview: a framed gradient "photo". No real photos or fake work. */
const FrameObj = ({ portrait = false }: { portrait?: boolean }) => (
  <div
    className={`w-full rounded-lg border border-white/20 bg-white/[0.06] p-1.5 shadow-xl shadow-black/40 backdrop-blur-sm ${
      portrait ? "pb-6" : ""
    }`}
  >
    <div
      className={`relative overflow-hidden rounded bg-gradient-to-br from-pixora-gold/35 via-pixora-card to-black/60 ${
        portrait ? "aspect-[3/4]" : "aspect-[4/3]"
      }`}
    >
      <span className="absolute right-[18%] top-[16%] h-[14%] w-[14%] rounded-full bg-pixora-gold/70" />
      <svg
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[55%] w-full text-black/50"
        fill="currentColor"
      >
        <path d="M0 60V38l22-22 20 24 16-14 24 26 18-12v20z" />
      </svg>
    </div>
  </div>
);

const OrbObj = () => (
  <div className="relative aspect-square w-full">
    <span className="absolute inset-0 rounded-full bg-pixora-gold/35 blur-2xl" />
    <span className="absolute inset-[30%] rounded-full bg-pixora-gold/80 blur-[3px]" />
  </div>
);

/* -------------------------------------------------------------------------- */
/*  Layout of the floating elements                                           */
/*  top = % of the FULL page height, x = % from the chosen side               */
/*  depth: + moves faster than the page (foreground), - slower (background)  */
/* -------------------------------------------------------------------------- */

type Anim = "float-a" | "float-b" | "float-c" | "swing3d" | "spin";

interface Item {
  top: number;
  side: "l" | "r";
  x: number;
  size: string; // responsive width classes
  depth: number;
  anim: Anim;
  dur: number;
  delay?: number;
  opacity: number;
  tilt?: number;
  mobile?: boolean; // show on small screens
  node: ReactNode;
}

const ITEMS: Item[] = [
  // Hero zone
  { top: 6, side: "l", x: 3, size: "w-16 md:w-28", depth: 0.1, anim: "swing3d", dur: 16, opacity: 0.5, mobile: true, node: <CameraObj /> },
  { top: 9, side: "r", x: 4, size: "w-20 md:w-36", depth: -0.06, anim: "float-b", dur: 18, opacity: 0.45, tilt: -6, mobile: true, node: <FrameObj /> },
  { top: 15, side: "r", x: 22, size: "w-8 md:w-16", depth: 0.14, anim: "float-a", dur: 11, opacity: 0.8, node: <OrbObj /> },
  { top: 22, side: "l", x: 10, size: "w-12 md:w-20", depth: -0.08, anim: "spin", dur: 70, opacity: 0.3, node: <ApertureObj /> },
  // Upper-middle
  { top: 29, side: "l", x: 2, size: "w-14 md:w-24", depth: 0.09, anim: "float-c", dur: 20, opacity: 0.45, tilt: 8, mobile: true, node: <FrameObj portrait /> },
  { top: 35, side: "r", x: 3, size: "w-16 md:w-28", depth: 0.12, anim: "swing3d", dur: 18, opacity: 0.45, mobile: true, node: <LensObj /> },
  { top: 42, side: "l", x: 4, size: "w-20 md:w-36", depth: -0.1, anim: "float-a", dur: 22, opacity: 0.35, tilt: 10, node: <FilmStripObj /> },
  { top: 48, side: "l", x: 18, size: "w-7 md:w-12", depth: 0.16, anim: "float-b", dur: 13, opacity: 0.75, node: <OrbObj /> },
  // Lower-middle
  { top: 54, side: "r", x: 8, size: "w-12 md:w-20", depth: 0.08, anim: "spin", dur: 55, opacity: 0.3, node: <CubeObj /> },
  { top: 61, side: "r", x: 2, size: "w-16 md:w-28", depth: 0.11, anim: "float-c", dur: 19, opacity: 0.45, tilt: -5, mobile: true, node: <ClapperObj /> },
  { top: 67, side: "l", x: 3, size: "w-20 md:w-36", depth: -0.07, anim: "float-a", dur: 17, opacity: 0.4, tilt: -8, node: <FrameObj /> },
  { top: 73, side: "r", x: 15, size: "w-12 md:w-24", depth: 0.1, anim: "spin", dur: 80, opacity: 0.25, node: <RingObj /> },
  // Footer zone
  { top: 80, side: "l", x: 5, size: "w-16 md:w-28", depth: 0.13, anim: "swing3d", dur: 15, opacity: 0.45, mobile: true, node: <CameraObj /> },
  { top: 86, side: "r", x: 4, size: "w-14 md:w-24", depth: -0.09, anim: "float-b", dur: 21, opacity: 0.45, tilt: 7, mobile: true, node: <FrameObj portrait /> },
  { top: 91, side: "l", x: 26, size: "w-8 md:w-14", depth: 0.15, anim: "float-a", dur: 12, opacity: 0.75, node: <OrbObj /> },
  { top: 94, side: "r", x: 26, size: "w-12 md:w-20", depth: 0.07, anim: "spin", dur: 65, opacity: 0.28, node: <TriangleObj /> },
  { top: 96, side: "l", x: 8, size: "w-12 md:w-20", depth: 0.1, anim: "swing3d", dur: 17, opacity: 0.4, node: <LensObj /> },
];

// Large soft gradient washes, spread down the whole page.
const WASHES = [
  { top: 4, left: -15, w: "w-[70vw]", h: "h-[60vh]", depth: 0.05, a: "float-a", dur: 32, o: "bg-pixora-gold/15" },
  { top: 33, left: 55, w: "w-[60vw]", h: "h-[55vh]", depth: -0.04, a: "float-b", dur: 38, o: "bg-pixora-gold/10" },
  { top: 62, left: -12, w: "w-[65vw]", h: "h-[55vh]", depth: 0.04, a: "float-c", dur: 36, o: "bg-pixora-gold/10" },
  { top: 90, left: 40, w: "w-[70vw]", h: "h-[50vh]", depth: -0.05, a: "float-a", dur: 34, o: "bg-pixora-gold/15" },
];

// Deterministic pseudo-random light particles (stable between renders).
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PARTICLES = Array.from({ length: 30 }, (_, i) => ({
  top: rnd() * 100,
  left: rnd() * 100,
  size: 2 + rnd() * 4,
  dur: 4 + rnd() * 6,
  delay: rnd() * 6,
  depth: (rnd() - 0.5) * 0.3,
  mobile: i % 2 === 0,
}));

const par = (top: number, depth: number): CSSProperties =>
  ({ top: `${top}%`, "--top": top / 100, "--depth": depth }) as CSSProperties;

interface LandingBackgroundProps {
  className?: string;
  children: ReactNode;
}

/**
 * Wrap the WHOLE landing page (navbar, every section, footer) in this component.
 * An absolutely-positioned layer spans the full page height behind the content, so
 * the floating elements are distributed from the hero to the footer and scroll with
 * the page, with extra parallax on top. Everything is pointer-events-none and
 * behind content (negative z-index inside an isolated stacking context).
 */
const LandingBackground = ({ className = "", children }: LandingBackgroundProps) => {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    // Reduced motion: no scroll parallax (CSS also disables all animations).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    const measure = () =>
      layer.style.setProperty("--ph", String(layer.offsetHeight));
    const update = () => {
      raf = 0;
      layer.style.setProperty(
        "--sy",
        String(window.scrollY + window.innerHeight / 2),
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    measure();
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro =
      "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    ro?.observe(layer);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={`relative isolate min-h-screen overflow-x-clip bg-pixora-dark text-white ${className}`}
    >
      <style>{`
        .pxr-par { transform: translate3d(0, calc((var(--sy, 0) - var(--ph, 0) * var(--top, 0)) * var(--depth, 0) * -1px), 0); will-change: transform; }
        @keyframes pxr-float-a { 0%,100% { transform: translate3d(0,0,0) rotate(0deg); } 50% { transform: translate3d(14px,-26px,0) rotate(4deg); } }
        @keyframes pxr-float-b { 0%,100% { transform: translate3d(0,0,0) rotate(0deg); } 50% { transform: translate3d(-20px,20px,0) rotate(-5deg); } }
        @keyframes pxr-float-c { 0%,100% { transform: translate3d(0,0,0) rotate(-3deg); } 33% { transform: translate3d(12px,18px,0) rotate(3deg); } 66% { transform: translate3d(-12px,-14px,0) rotate(-6deg); } }
        @keyframes pxr-swing3d { 0%,100% { transform: perspective(600px) rotateY(-24deg) rotateX(8deg) translateY(0); } 50% { transform: perspective(600px) rotateY(24deg) rotateX(-6deg) translateY(-18px); } }
        @keyframes pxr-spin { to { transform: rotate(360deg); } }
        @keyframes pxr-twinkle { 0%,100% { opacity: .15; transform: scale(.8); } 50% { opacity: .9; transform: scale(1.3); } }
        @media (prefers-reduced-motion: reduce) {
          .pxr-anim { animation: none !important; }
          .pxr-par { transform: none !important; will-change: auto; }
        }
      `}</style>

      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Moving gradient / light washes */}
        {WASHES.map((w, i) => (
          <div key={`w${i}`} className="pxr-par absolute" style={{ ...par(w.top, w.depth), left: `${w.left}%` }}>
            <div
              className={`pxr-anim rounded-full blur-[130px] ${w.w} ${w.h} ${w.o}`}
              style={{ animation: `pxr-${w.a} ${w.dur}s ease-in-out infinite` }}
            />
          </div>
        ))}

        {/* Light particles */}
        {PARTICLES.map((p, i) => (
          <div
            key={`p${i}`}
            className={`pxr-par absolute ${p.mobile ? "" : "hidden md:block"}`}
            style={{ ...par(p.top, p.depth), left: `${p.left}%` }}
          >
            <span
              className="pxr-anim block rounded-full bg-pixora-gold shadow-[0_0_10px_2px] shadow-pixora-gold/50"
              style={{
                width: p.size,
                height: p.size,
                animation: `pxr-twinkle ${p.dur}s ease-in-out ${p.delay}s infinite`,
              }}
            />
          </div>
        ))}

        {/* Floating photography objects, frames, shapes and orbs */}
        {ITEMS.map((it, i) => (
          <div
            key={`i${i}`}
            className={`pxr-par absolute text-pixora-gold ${it.size} ${it.mobile ? "" : "hidden md:block"}`}
            style={{
              ...par(it.top, it.depth),
              [it.side === "l" ? "left" : "right"]: `${it.x}%`,
              opacity: it.opacity,
            }}
          >
            <div
              className="pxr-anim"
              style={{
                animation: `pxr-${it.anim} ${it.dur}s ${it.anim === "spin" ? "linear" : "ease-in-out"} ${it.delay ?? 0}s infinite`,
              }}
            >
              <div style={it.tilt ? { transform: `rotate(${it.tilt}deg)` } : undefined}>
                {it.node}
              </div>
            </div>
          </div>
        ))}
      </div>

      {children}
    </div>
  );
};

export default LandingBackground;