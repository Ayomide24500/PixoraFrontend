// import { Search, CalendarCheck, Sparkles } from "lucide-react";

// const STEPS = [
//   {
//     step: "01",
//     title: "Search & Discover",
//     description:
//       "Filter verified photographers, videographers, and cinematographers by specific creative styles and Lagos locations.",
//     icon: Search,
//   },
//   {
//     step: "02",
//     title: "Review & Book",
//     description:
//       "Inspect detailed portfolio rates, check real-time availability, and submit direct booking or quote requests securely.",
//     icon: CalendarCheck,
//   },
//   {
//     step: "03",
//     title: "Create & Deliver",
//     description:
//       "Collaborate seamlessly with protected milestone payments and receive your high-resolution media deliverables on time.",
//     icon: Sparkles,
//   },
// ];

// const HowItWorks = () => {
//   return (
//     <section
//       id="how-it-works"
//       className="py-20 px-4 sm:px-6 lg:px-8 bg-black/40 border-t border-pixora-border/40 scroll-mt-20"
//     >
//       <div className="max-w-7xl mx-auto">
//         <div className="text-center max-w-2xl mx-auto mb-16">
//           <span className="text-xs font-semibold uppercase tracking-widest text-pixora-gold mb-3 block">
//             Seamless Workflow
//           </span>
//           <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
//             How Pixora Works for You
//           </h2>
//           <p className="text-gray-400 text-sm sm:text-base mt-3">
//             Whether you are booking elite visual talent or managing your
//             production business, we simplify every step.
//           </p>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
//           {STEPS.map((item, idx) => {
//             const Icon = item.icon;
//             return (
//               <div
//                 key={idx}
//                 className="bg-pixora-card border border-pixora-border p-8 rounded-2xl relative group hover:border-pixora-gold/50 transition-all duration-300"
//               >
//                 <div className="absolute top-6 right-6 text-3xl font-black text-white/5 group-hover:text-pixora-gold/15 transition-colors">
//                   {item.step}
//                 </div>
//                 <div className="w-12 h-12 rounded-xl bg-pixora-gold/10 border border-pixora-gold/30 flex items-center justify-center text-pixora-gold mb-6">
//                   <Icon className="w-6 h-6" />
//                 </div>
//                 <h3 className="text-lg font-bold text-white mb-2">
//                   {item.title}
//                 </h3>
//                 <p className="text-sm text-gray-400 leading-relaxed">
//                   {item.description}
//                 </p>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     </section>
//   );
// };
// export default HowItWorks;


import { Search, CalendarCheck, Sparkles, ArrowRight } from "lucide-react";
import Reveal from "./Reveal";

const STEPS = [
  {
    step: "01",
    title: "Search & Discover",
    description:
      "Filter photographers, videographers and cinematographers by creative style and location, and explore their portfolios.",
    icon: Search,
  },
  {
    step: "02",
    title: "Review & Book",
    description:
      "Compare services and rates, check availability, and send your booking request with the date, time and location of your shoot.",
    icon: CalendarCheck,
  },
  {
    step: "03",
    title: "Create & Deliver",
    description:
      "Agree on the details with your creator, stay in touch through your booking conversation, and manage everything from your account.",
    icon: Sparkles,
  },
];

interface HowItWorksProps {
  /** Optional creator sign-up route. The CTA only renders when provided. */
  providerCtaHref?: string;
}

const HowItWorks = ({ providerCtaHref }: HowItWorksProps) => {
  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8"
    >
      {/* Soft fade so the section blends with the page video instead of hiding it */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-pixora-dark/30 to-transparent" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.25em] text-pixora-gold">
            Seamless Workflow
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            How Pixora Works for You
          </h2>
          <p className="mt-4 text-sm text-gray-300 sm:text-base">
            Whether you are booking visual talent or growing your production
            business, every step is kept simple.
          </p>
        </Reveal>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {/* Connector line behind the cards (desktop only) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16%] right-[16%] top-[3.25rem] hidden h-px bg-gradient-to-r from-transparent via-pixora-gold/40 to-transparent md:block"
          />
          {STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.step} delay={idx * 120}>
                <div className="group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-pixora-card/60 p-8 shadow-xl shadow-black/30 backdrop-blur-xl transition-all duration-300 hover:border-pixora-gold/50 motion-safe:hover:-translate-y-1">
                  <div className="pointer-events-none absolute right-6 top-5 text-4xl font-black text-white/5 transition-colors group-hover:text-pixora-gold/20">
                    {item.step}
                  </div>
                  <div className="relative mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-pixora-gold/30 bg-pixora-gold/10 text-pixora-gold">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-gray-300">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {providerCtaHref && (
          <Reveal delay={200} className="mt-12 flex justify-center">
            <a
              href={providerCtaHref}
              className="group inline-flex items-center gap-2 rounded-full border border-pixora-gold/40 bg-black/30 px-6 py-3 text-sm font-semibold text-pixora-gold backdrop-blur-md transition-colors hover:bg-pixora-gold hover:text-black"
            >
              Are you a creator? Join Pixora
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
};

export default HowItWorks;