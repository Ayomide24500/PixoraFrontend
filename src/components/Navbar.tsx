import React, { useCallback, useRef, useState } from "react";
import { Menu, X, User, LayoutDashboard, LogOut, Bell } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import pic from "../assets/logo.png";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import { AnimatedDropdown } from "@/components/animations/AnimatedDropdown";
import useDropdownDismiss from "@/components/animations/useDropdownDismiss";

interface NavbarProps {
  activeRole?: "customer" | "provider" | "admin";
  onRoleChange?: (role: "customer" | "provider" | "admin") => void;
  onOpenAuth: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onOpenAuth }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useSocket();
  const navigate = useNavigate();
  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  useDropdownDismiss(headerRef, mobileMenuOpen, closeMobileMenu, mobileMenuButtonRef);

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
    navigate("/");
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 bg-pixora-dark/90 backdrop-blur-md border-b border-pixora-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Tagline */}
        <Link to="/" className="flex items-center gap-3 cursor-pointer">
          <img
            src={pic}
            alt="Pixora Logo"
            className="h-10 w-auto object-contain invert mix-blend-screen drop-shadow-[0_0_8px_rgba(226,190,88,0.3)] transition-transform hover:scale-105"
          />
          <div>
            <span className="text-xl sm:text-2xl font-black tracking-wider text-white">
              PIXORA
            </span>
            <span className="block text-[9px] tracking-widest text-pixora-gold font-medium uppercase">
              Where Vision Becomes Visual
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-300">
          <a
            href="/#explore"
            className="hover:text-pixora-gold transition-colors"
          >
            Explore Talent
          </a>
          <a
            href="/#how-it-works"
            className="hover:text-pixora-gold transition-colors"
          >
            How it Works
          </a>
          <Link
            to="/contact"
            className="hover:text-pixora-gold transition-colors"
          >
            Support
          </Link>
        </nav>

        {/* Right Side Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <button
                onClick={() => navigate("/dashboard")}
                className="relative px-4 py-2.5 rounded-xl bg-pixora-gold hover:bg-pixora-goldHover text-black text-sm font-semibold transition-all flex items-center gap-2 shadow-lg shadow-pixora-gold/10"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
                {unreadCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-black text-pixora-gold text-[10px] font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2.5 rounded-xl bg-pixora-card border border-pixora-border hover:border-rose-500/40 text-gray-300 hover:text-rose-300 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-pixora-card border border-pixora-border hover:border-pixora-gold text-white text-sm font-medium transition-colors flex items-center gap-2"
            >
              <User className="w-4 h-4 text-pixora-gold" />
              <span>Sign In</span>
            </button>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-3">
          {isAuthenticated && user ? (
            <button
              onClick={() => navigate("/dashboard")}
              className="relative px-3 py-1.5 rounded-lg bg-pixora-gold text-black font-semibold text-xs flex items-center gap-1.5"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Workspace</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-lg bg-pixora-gold text-black font-semibold text-xs"
            >
              Sign In
            </button>
          )}
          <button
            ref={mobileMenuButtonRef}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-gray-300 hover:text-white p-1 focus:outline-none"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="pixora-mobile-navigation"
          >
            {mobileMenuOpen ? (
              <X className="w-7 h-7" />
            ) : (
              <Menu className="w-7 h-7" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatedDropdown open={mobileMenuOpen} className="md:hidden origin-top border-b border-pixora-border bg-pixora-card px-4 pb-6 pt-4">
          <nav id="pixora-mobile-navigation" aria-label="Mobile navigation" className="space-y-4">
          <div className="flex flex-col space-y-3 text-sm text-gray-300">
            <a
              href="/#explore"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-pixora-gold"
            >
              Explore Talent
            </a>
            <a
              href="/#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-pixora-gold"
            >
              How it Works
            </a>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 hover:text-pixora-gold"
            >
              Support Center
            </Link>
            {isAuthenticated && user && (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    navigate("/dashboard");
                  }}
                  className="py-2 text-left text-pixora-gold font-semibold"
                >
                  Open {user.role} dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="py-2 text-left text-rose-400 font-medium"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
          </nav>
      </AnimatedDropdown>
    </header>
  );
};

export default Navbar;
