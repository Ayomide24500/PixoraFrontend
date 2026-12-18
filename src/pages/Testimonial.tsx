// import { Star } from "lucide-react";

// const REVIEWS = [
//   {
//     quote:
//       "Pixora changed how I source cinematographers for high-profile events in Lagos. No more endless Instagram DM scrolling—verified portfolios and direct booking make everything effortless.",
//     author: "Tola Adesina",
//     role: "Creative Director, Apex Media",
//     location: "Victoria Island",
//   },
//   {
//     quote:
//       "As a professional videographer, getting my work in front of serious corporate clients used to be tough. Pixora's dashboard and secure booking flow give me total peace of mind.",
//     author: "Kelechi Okafor",
//     role: "Lead Cinematographer",
//     location: "Lekki Phase 1",
//   },
// ];

// const Testimonials = () => {
//   return (
//     <section className="py-20 px-4 sm:px-6 lg:px-8 bg-pixora-dark border-t border-pixora-border/40">
//       <div className="max-w-7xl mx-auto">
//         <div className="text-center max-w-2xl mx-auto mb-16">
//           <span className="text-xs font-semibold uppercase tracking-widest text-pixora-gold mb-3 block">
//             Trusted by Creators & Clients
//           </span>
//           <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
//             Loved Across the Creative Industry
//           </h2>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
//           {REVIEWS.map((review, idx) => (
//             <div
//               key={idx}
//               className="bg-pixora-card border border-pixora-border p-8 rounded-2xl flex flex-col justify-between"
//             >
//               <div>
//                 <div className="flex gap-1 text-pixora-gold mb-4">
//                   {[...Array(5)].map((_, i) => (
//                     <Star key={i} className="w-4 h-4 fill-pixora-gold" />
//                   ))}
//                 </div>
//                 <p className="text-gray-300 text-sm sm:text-base leading-relaxed italic mb-6">
//                   "{review.quote}"
//                 </p>
//               </div>
//               <div className="border-t border-pixora-border/60 pt-4 flex justify-between items-center">
//                 <div>
//                   <h4 className="font-bold text-white text-sm">
//                     {review.author}
//                   </h4>
//                   <p className="text-xs text-gray-400">{review.role}</p>
//                 </div>
//                 <span className="text-xs px-2.5 py-1 rounded-full bg-black/40 border border-pixora-border text-gray-400">
//                   {review.location}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//     </section>
//   );
// };

// export default Testimonials;


import { Check, Users, Camera } from "lucide-react";
import Reveal from "./Reveal";

/**
 * The previous version of this section showed invented quotes, named people and
 * 5-star ratings. Those have been removed. This section now describes what
 * Pixora actually offers each side of the marketplace. The default export keeps
 * the name `Testimonials` so existing imports keep working. When real,
 * consented reviews exist, they can be rendered here from real data.
 */
const AUDIENCES = [
  {
    icon: Users,
    eyebrow: "For customers",
    title: "Find the right creator, book with confidence",
    points: [
      "Discover creators and explore their portfolios",
      "Compare services and rates side by side",
      "Check availability and request a booking",
      "Talk to your provider and manage your bookings in one place",
    ],
  },
  {
    icon: Camera,
    eyebrow: "For creators",
    title: "Showcase your work, get booked",
    points: [
      "Present your portfolio and publish your services",
      "Manage your availability",
      "Receive and respond to booking requests",
      "Communicate with customers directly",
    ],
  },
];

const Testimonials = () => {
  return (
    <section className="relative px-4 py-24 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-pixora-dark/30 to-transparent" />

      <div className="relative mx-auto max-w-7xl">
        <Reveal className="mx-auto mb-16 max-w-2xl text-center">
          <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.25em] text-pixora-gold">
            Built for both sides
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            One marketplace for clients and creators
          </h2>
        </Reveal>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {AUDIENCES.map((audience, idx) => {
            const Icon = audience.icon;
            return (
              <Reveal key={audience.eyebrow} delay={idx * 120}>
                <div className="h-full rounded-2xl border border-white/10 bg-pixora-card/60 p-8 shadow-xl shadow-black/30 backdrop-blur-xl transition-all duration-300 hover:border-pixora-gold/40 motion-safe:hover:-translate-y-1">
                  <div className="mb-5 flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-pixora-gold/30 bg-pixora-gold/10 text-pixora-gold">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-semibold uppercase tracking-widest text-pixora-gold">
                      {audience.eyebrow}
                    </span>
                  </div>
                  <h3 className="mb-5 text-xl font-bold text-white">
                    {audience.title}
                  </h3>
                  <ul className="space-y-3">
                    {audience.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-3 text-sm leading-relaxed text-gray-300"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-pixora-gold" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;