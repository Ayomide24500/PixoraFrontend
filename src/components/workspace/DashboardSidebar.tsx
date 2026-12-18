import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { LayoutDashboard, Search, CalendarDays, MessageCircle, Bell, Wallet, UserRound, Settings, CircleHelp, Camera, BriefcaseBusiness, Images, Clock3, CheckCircle2, X, Menu, ChevronLeft, ChevronRight, LogOut, type LucideIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import type { Role } from "@/types";
import { drawerBackdropVariants, drawerVariants } from "@/components/animations/animationVariants";
// This module exports view metadata alongside its component for the dashboard router.
/* eslint-disable react-refresh/only-export-components */

export type WorkspaceView = "overview" | "discover" | "bookings" | "pending" | "active" | "completed" | "cancelled" | "disputes" | "messages" | "notifications" | "transactions" | "balances" | "profile" | "settings" | "help" | "studio" | "services" | "portfolio" | "availability" | "requests" | "earnings" | "commission" | "verification";
type Item = { label: string; view: WorkspaceView; icon: LucideIcon };
type Group = { title: string; items: Item[] };
const customerGroups: Group[] = [
  { title: "WORKSPACE", items: [{ label: "Overview", view: "overview", icon: LayoutDashboard }, { label: "Find a Creator", view: "discover", icon: Search }] },
  { title: "BOOKINGS", items: [{ label: "All Bookings", view: "bookings", icon: CalendarDays }, { label: "Pending Bookings", view: "pending", icon: Clock3 }, { label: "Active Bookings", view: "active", icon: BriefcaseBusiness }, { label: "Completed Bookings", view: "completed", icon: CheckCircle2 }, { label: "Cancelled Bookings", view: "cancelled", icon: X }, { label: "Disputes", view: "disputes", icon: CircleHelp }] },
  { title: "COMMUNICATION", items: [{ label: "Messages", view: "messages", icon: MessageCircle }, { label: "Notifications", view: "notifications", icon: Bell }] },
  { title: "PAYMENTS", items: [{ label: "Payment Records", view: "transactions", icon: Wallet }, { label: "Outstanding Balances", view: "balances", icon: Wallet }] },
  { title: "ACCOUNT", items: [{ label: "My Profile", view: "profile", icon: UserRound }, { label: "Account Settings", view: "settings", icon: Settings }, { label: "Help & Support", view: "help", icon: CircleHelp }] },
];
const providerGroups: Group[] = [
  { title: "WORKSPACE", items: [{ label: "Overview", view: "overview", icon: LayoutDashboard }, { label: "My Studio", view: "studio", icon: Camera }] },
  { title: "SERVICES & PORTFOLIO", items: [{ label: "My Services", view: "services", icon: BriefcaseBusiness }, { label: "My Portfolio", view: "portfolio", icon: Images }, { label: "Availability & Schedule", view: "availability", icon: Clock3 }] },
  { title: "BOOKINGS & JOBS", items: [{ label: "Booking Requests", view: "requests", icon: Bell }, { label: "All Bookings", view: "bookings", icon: CalendarDays }, { label: "Active Jobs", view: "active", icon: BriefcaseBusiness }, { label: "Completed Jobs", view: "completed", icon: CheckCircle2 }, { label: "Cancelled Bookings", view: "cancelled", icon: X }, { label: "Disputes", view: "disputes", icon: CircleHelp }] },
  { title: "FINANCIALS", items: [{ label: "Payment Records", view: "transactions", icon: Wallet }, { label: "Earnings Overview", view: "earnings", icon: Wallet }, { label: "Outstanding Balances", view: "balances", icon: Wallet }, { label: "Pixora Commission", view: "commission", icon: Wallet }] },
  { title: "COMMUNICATION", items: [{ label: "Messages", view: "messages", icon: MessageCircle }, { label: "Notifications", view: "notifications", icon: Bell }] },
  { title: "ACCOUNT", items: [{ label: "My Profile", view: "profile", icon: UserRound }, { label: "Verification Status", view: "verification", icon: CheckCircle2 }, { label: "Account Settings", view: "settings", icon: Settings }, { label: "Help & Support", view: "help", icon: CircleHelp }] },
];
const labels = new Map([...customerGroups, ...providerGroups].flatMap((group) => group.items.map(({ view, label }) => [view, label] as const)));

export const dashboardGroups = (role: Role) => role === "provider" ? providerGroups : customerGroups;
export const dashboardViewLabel = (view: WorkspaceView) => labels.get(view) || "Dashboard";

const DashboardSidebar = ({ role, view, onNavigate }: { role: Role; view: WorkspaceView; onNavigate: (view: WorkspaceView) => void }) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useSocket();
  const reduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpen = useRef(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(`pixora-sidebar-${role}`) === "collapsed");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const groups = dashboardGroups(role);
  const go = (next: WorkspaceView) => { onNavigate(next); setDrawerOpen(false); };
  const toggleCollapse = () => setCollapsed((was) => { localStorage.setItem(`pixora-sidebar-${role}`, was ? "expanded" : "collapsed"); return !was; });
  useEffect(() => {
    if (!drawerOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setDrawerOpen(false); };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener("keydown", closeOnEscape); };
  }, [drawerOpen]);
  useEffect(() => { if (wasDrawerOpen.current && !drawerOpen) menuButtonRef.current?.focus(); wasDrawerOpen.current = drawerOpen; }, [drawerOpen]);
  const content = <>
    <Link to="/" className="flex items-center gap-3 px-3 py-2" onClick={() => setDrawerOpen(false)}><img src="/icons.svg" alt="Pixora" className="h-9 w-9 rounded-lg" /><span className={collapsed ? "sr-only" : "text-lg font-bold tracking-wide"}>PIXORA</span></Link>
    <div className={`mx-3 mt-4 rounded-lg border border-pixora-gold/20 bg-pixora-gold/5 px-3 py-2 text-[10px] font-bold tracking-[.16em] text-pixora-gold ${collapsed ? "text-center" : ""}`} title={`${role.toUpperCase()} WORKSPACE`}>{collapsed ? role === "provider" ? "P" : "C" : `${role.toUpperCase()} WORKSPACE`}</div>
    <nav aria-label="Dashboard navigation" className="mt-4 flex-1 space-y-5 overflow-y-auto px-2 pb-4">{groups.map((group) => <section key={group.title}><motion.h2 animate={{ opacity: collapsed ? 0 : 1, height: collapsed ? 0 : "auto" }} transition={{ duration: reduceMotion ? 0 : 0.16 }} className="overflow-hidden px-3 pb-2 text-[9px] font-bold tracking-[.16em] text-gray-500">{group.title}</motion.h2><div className="space-y-1">{group.items.map((item) => { const Icon = item.icon; const active = view === item.view; return <motion.button layout key={item.view} type="button" title={collapsed ? item.label : undefined} aria-current={active ? "page" : undefined} onClick={() => go(item.view)} whileHover={reduceMotion ? undefined : { x: 2 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs ${active ? "font-bold text-black" : "text-gray-400 hover:bg-white/5 hover:text-white"}`}><AnimatePresence>{active && <motion.span layoutId={`active-nav-${role}`} className="absolute inset-0 rounded-xl bg-pixora-gold" transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 440, damping: 34 }} />}</AnimatePresence><Icon size={16} className="relative z-10 shrink-0" /><AnimatePresence initial={false}>{!collapsed && <motion.span initial={reduceMotion ? false : { opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} className="relative z-10 truncate">{item.label}</motion.span>}</AnimatePresence>{item.view === "notifications" && unreadCount > 0 && <span className="relative z-10 ml-auto rounded-full bg-rose-500 px-1.5 py-0.5 text-[9px] text-white">{unreadCount}</span>}</motion.button>; })}</div></section>)}</nav>
    <div className="border-t border-pixora-border p-3"><button type="button" title={collapsed ? "My Profile" : undefined} onClick={() => go("profile")} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-white/5"><span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-pixora-gold/15 text-sm font-bold text-pixora-gold">{user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.fullName?.[0]?.toUpperCase() || "P"}</span><AnimatePresence initial={false}>{!collapsed && <motion.span initial={reduceMotion ? false : { opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={{ duration: reduceMotion ? 0 : 0.16 }} className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-white">{user?.fullName}</span><span className="text-[10px] capitalize text-gray-500">{role}</span></motion.span>}</AnimatePresence></button><button type="button" title="Sign out" onClick={() => void logout()} className={`mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs text-gray-400 hover:bg-rose-500/10 hover:text-rose-300 ${collapsed ? "justify-center" : ""}`}><LogOut size={15} /><span className={collapsed ? "sr-only" : ""}>Sign out</span></button></div>
    <button type="button" onClick={toggleCollapse} className="hidden h-10 items-center justify-center border-t border-pixora-border text-gray-500 hover:text-white lg:flex" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
  </>;
  const motionTransition = reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const };
  const mobileDrawerVariants = reduceMotion ? { closed: { x: 0, opacity: 0 }, open: { x: 0, opacity: 1 } } : drawerVariants;
  return <><button ref={menuButtonRef} type="button" onClick={() => setDrawerOpen(true)} className="fixed left-4 top-4 z-30 rounded-lg border border-pixora-border bg-pixora-card p-2 text-white lg:hidden" aria-label="Open navigation" aria-expanded={drawerOpen}><Menu size={20} /></button>
    <motion.aside aria-label={`${role} workspace navigation`} style={{ width: collapsed ? 76 : 256 }} animate={{ width: collapsed ? 76 : 256 }} transition={motionTransition} className="sticky top-0 hidden h-screen shrink-0 flex-col border-r border-pixora-border bg-pixora-card lg:flex">{content}</motion.aside>
    <AnimatePresence>{drawerOpen && <>
      <motion.button key="dashboard-drawer-backdrop" aria-label="Close navigation backdrop" onClick={() => setDrawerOpen(false)} variants={drawerBackdropVariants} initial="closed" animate="open" exit="closed" transition={motionTransition} className="fixed inset-0 z-40 bg-black/70 lg:hidden" />
      <motion.aside key="dashboard-mobile-drawer" role="dialog" aria-modal="true" aria-label={`${role} workspace navigation`} variants={mobileDrawerVariants} initial="closed" animate="open" exit="closed" transition={motionTransition} className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-pixora-border bg-pixora-card lg:hidden"><button type="button" className="absolute right-3 top-4 rounded p-1 text-gray-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-pixora-gold" aria-label="Close navigation" onClick={() => setDrawerOpen(false)}><X size={18} /></button>{content}</motion.aside>
    </>}</AnimatePresence>
  </>;
};
export default DashboardSidebar;
