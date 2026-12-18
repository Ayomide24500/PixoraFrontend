import HeroPage from "@/pages/HeroPage";
import Navbar from "@/components/Navbar";
import { ProviderGrid } from "@/components/ProviderCard";
import type { Provider } from "@/components/ProviderCard";
import ProviderModal from "@/components/ProviderModal";
import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import HowItWorks from "./HowItWork";
import Testimonials from "./Testimonial";
import Footer from "./Footer";
import AuthModal from "./Auth/AuthModal";
import LandingBackground from "./LandingBackground";

const Homepage = () => {
  const [searchCategory, setSearchCategory] = useState<string>("");
  const [searchLocation, setSearchLocation] = useState<string>("");
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(
    null,
  );

  const handleSearchSubmit = (params: {
    category: string;
    location: string;
  }) => {
    setSearchCategory(params.category);
    setSearchLocation(params.location);

    setTimeout(() => {
      const exploreSection = document.getElementById("explore");
      if (exploreSection) {
        exploreSection.scrollIntoView({ behavior: "smooth" });
      }
    }, 50);
  };

  return (
    <LandingBackground className="font-sans selection:bg-pixora-gold selection:text-black">
      <Navbar onOpenAuth={() => setAuthModalOpen(true)} />

      <HeroPage onSearchSubmit={handleSearchSubmit} />

      <div id="explore">
        <ProviderGrid
          categoryFilter={searchCategory}
          locationFilter={searchLocation}
        onSelectProvider={setSelectedProvider}
        />
      </div>

      <HowItWorks />
      <Testimonials />
      <Footer />

      <AnimatePresence mode="wait">
        {selectedProvider && <ProviderModal key={selectedProvider.id} provider={selectedProvider} onClose={() => setSelectedProvider(null)} onRequireAuth={() => setAuthModalOpen(true)} />}
      </AnimatePresence>

      <AnimatePresence>
      {authModalOpen && (
        <AuthModal
          key="auth-modal"
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialView="login"
        />
      )}
      </AnimatePresence>
    </LandingBackground>
  );
};

export default Homepage;
