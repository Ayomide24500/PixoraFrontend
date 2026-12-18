import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import { useBookings } from "@/hooks/usePixoraData";
import BookingsPanel from "@/components/workspace/BookingsPanel";
import MessagingPanel from "@/components/workspace/MessagingPanel";
import ProviderStudioPanel from "@/components/workspace/ProviderStudioPanel";
import ProfileSettingsPanel from "@/components/workspace/ProfileSettingsPanel";
import AdminConsolePanel from "@/components/workspace/AdminConsolePanel";
import { adminGetAnalytics, paymentListTransactions } from "@/api";
import type { AdminAnalytics, PaymentTransactionItem, Role } from "@/types";
import { ProviderGrid } from "@/components/ProviderCard";
import type { Provider } from "@/components/ProviderCard";
import ProviderModal from "@/components/ProviderModal";
import DashboardSidebar, { dashboardViewLabel, type WorkspaceView } from "@/components/workspace/DashboardSidebar";
import type { BackendBooking, NotificationItem, Role as UserRole } from "@/types";
import PageTransition from "@/components/animations/PageTransition";
import { StaggerContainer, StaggerItem } from "@/components/animations/Stagger";
import DashboardPageHeader from "@/components/workspace/DashboardPageHeader";

const Overview = ({ role, bookings, loading, error, notifications, onNavigate, onOpenMessages }: { role: UserRole; bookings: BackendBooking[]; loading: boolean; error: string | null; notifications: NotificationItem[]; onNavigate: (view: WorkspaceView) => void; onOpenMessages: () => void }) => {
  const count = (statuses: string[]) => bookings.filter((booking) => statuses.includes(booking.bookingStatus)).length;
  const money = (minor: number) => (minor / 100).toLocaleString("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
  const provider = role === "provider";
  const metrics = provider ? [
    ["Booking requests", count(["pending"])], ["Accepted", count(["accepted", "confirmed"])], ["Active jobs", count(["in_progress", "awaiting_completion"])], ["Completed", count(["completed"])],
    ["Agreed booking value", money(bookings.reduce((sum, item) => sum + item.agreedPriceMinor, 0))], ["Expected creator share", money(bookings.reduce((sum, item) => sum + item.providerNetMinor, 0))], ["Pixora commission", money(bookings.reduce((sum, item) => sum + item.providerCommissionMinor, 0))], ["Recorded payments", money(bookings.reduce((sum, item) => sum + item.amountPaidMinor, 0))], ["Outstanding balances", money(bookings.reduce((sum, item) => sum + item.outstandingAmountMinor, 0))],
  ] : [["Total bookings", bookings.length], ["Pending", count(["pending"])], ["Active", count(["accepted", "confirmed", "in_progress", "awaiting_completion"])], ["Completed", count(["completed"])], ["Outstanding balances", money(bookings.reduce((sum, item) => sum + item.outstandingAmountMinor, 0))]];
  return <section className="space-y-6">{loading && <p className="text-sm text-gray-400">Loading marketplace activity…</p>}{error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}<StaggerContainer className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{metrics.map(([label, value]) => <StaggerItem key={label}><article className="rounded-2xl border border-pixora-border bg-pixora-card p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-2 text-xl font-bold text-white">{value}</p></article></StaggerItem>)}</StaggerContainer><div className="grid gap-5 lg:grid-cols-2"><section className="rounded-2xl border border-pixora-border bg-pixora-card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold">Recent bookings</h2><button onClick={() => onNavigate("bookings")} className="text-xs text-pixora-gold">View all</button></div>{bookings.length ? bookings.slice(0, 4).map((booking) => <div key={booking._id} className="flex justify-between gap-3 border-b border-white/5 py-3 text-sm"><span className="truncate">{booking.serviceDescription}</span><span className="shrink-0 text-xs capitalize text-gray-400">{booking.bookingStatus.replaceAll("_", " ")}</span></div>) : !loading && <p className="py-6 text-sm text-gray-500">No booking activity yet.</p>}</section><section className="rounded-2xl border border-pixora-border bg-pixora-card p-5"><div className="flex items-center justify-between"><h2 className="font-semibold">Recent notifications</h2><button onClick={() => onNavigate("notifications")} className="text-xs text-pixora-gold">View all</button></div>{notifications.slice(0, 4).map((item) => <p key={item._id} className="border-b border-white/5 py-3 text-sm">{item.title}<span className="block text-xs text-gray-400">{item.message}</span></p>)}{notifications.length === 0 && <p className="py-6 text-sm text-gray-500">No recent notifications.</p>}<button onClick={onOpenMessages} className="mt-3 text-xs text-pixora-gold">Open messages</button></section></div>{provider ? <p className="text-xs text-gray-500">Creator share and commission are expected accounting amounts. Recorded payments may include declarations awaiting confirmation.</p> : <button onClick={() => onNavigate("discover")} className="rounded-xl bg-pixora-gold px-5 py-3 text-sm font-semibold text-black">Find a Creator</button>}</section>;
};

const FinancialSummary = ({ bookings, loading, error, view }: { bookings: BackendBooking[]; loading: boolean; error: string | null; view: string }) => {
  const total = (field: "agreedPriceMinor" | "providerNetMinor" | "providerCommissionMinor" | "amountPaidMinor" | "outstandingAmountMinor") => bookings.reduce((sum, booking) => sum + booking[field], 0);
  const money = (minor: number) => (minor / 100).toLocaleString("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
  const rows = view === "balances" ? [["Outstanding balance", total("outstandingAmountMinor")]] : view === "commission" ? [["Pixora commission (expected)", total("providerCommissionMinor")]] : [["Agreed booking value", total("agreedPriceMinor")], ["Creator share (expected)", total("providerNetMinor")], ["Pixora commission (expected)", total("providerCommissionMinor")], ["Payments recorded", total("amountPaidMinor")], ["Outstanding balance", total("outstandingAmountMinor")]];
  return <section className="space-y-4">{loading && <p className="text-sm text-gray-400">Loading financial records…</p>}{error && <p role="alert" className="text-sm text-rose-300">{error}</p>}<div className="grid gap-3 sm:grid-cols-2">{rows.map(([label, amount]) => <article key={label} className="rounded-xl border border-pixora-border bg-pixora-card p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-2 text-xl font-semibold">{money(Number(amount))}</p></article>)}</div><p className="text-xs text-gray-500">Recorded amounts are accounting records. Direct payment declarations are not treated as confirmed receipts until confirmed. Pixora does not process or hold funds.</p>{bookings.length === 0 && !loading && <p className="text-sm text-gray-500">No matching booking financial records.</p>}</section>;
};

type DashboardTab = WorkspaceView | "admin-users"
  | "admin-categories"
  | "admin-disputes"
  | "admin-reviews"
  | "admin-transactions"
  | "admin-analytics";

const adminTabs: { id: DashboardTab; label: string }[] = [
  { id: "admin-analytics", label: "Analytics" },
  { id: "bookings", label: "Bookings" },
  { id: "admin-users", label: "Users & verification" },
  { id: "admin-categories", label: "Categories" },
  { id: "admin-reviews", label: "Reviews & portfolio" },
  { id: "admin-disputes", label: "Disputes & moderation" },
  { id: "admin-transactions", label: "Payment records" },
];

const dashboardDescriptions: Record<string, string> = {
  customer: "Overview|Track your bookings and marketplace activity.",
  provider: "Overview|Review booking activity and your creator performance.",
  "customer:discover": "Find a Creator|Discover and connect with professional visual creators.",
  "customer:bookings": "My Bookings|View booking requests, agreements and ongoing projects.",
  "customer:pending": "Pending Bookings|Review booking requests awaiting a creator’s response.",
  "customer:active": "Active Bookings|Follow the progress of your current projects.",
  "customer:completed": "Completed Bookings|Review completed projects and their records.",
  "customer:cancelled": "Cancelled Bookings|Review bookings that have been cancelled.",
  "customer:disputes": "Disputes|Review bookings with an open dispute.",
  "customer:messages": "Messages|Communicate with creators you have contacted or booked.",
  "customer:notifications": "Notifications|Stay informed about booking and account updates.",
  "customer:transactions": "Payment Records|Review payment records associated with your bookings.",
  "customer:balances": "Outstanding Balances|Review remaining balances on your bookings.",
  "customer:profile": "My Profile|Manage your personal account information.",
  "customer:settings": "Account Settings|Manage your account preferences and security.",
  "customer:help": "Help & Support|Get help with your Pixora account or a booking.",
  "provider:studio": "My Studio|Manage your creator profile, studio details and professional activity.",
  "provider:services": "My Services|Create and manage the services you offer, including pricing and packages.",
  "provider:portfolio": "My Portfolio|Showcase and manage your photography, videography and creative work.",
  "provider:availability": "Availability & Schedule|Update the studio details, working days and blocked dates used for booking availability.",
  "provider:requests": "Booking Requests|Review customer booking requests and respond to proposed terms.",
  "provider:bookings": "All Bookings|View and manage customer booking requests and active jobs.",
  "provider:pending": "Pending Bookings|Review booking requests awaiting your response.",
  "provider:active": "Active Jobs|Track accepted projects that are in progress.",
  "provider:completed": "Completed Jobs|Review completed work and its booking records.",
  "provider:cancelled": "Cancelled Bookings|Review bookings that have been cancelled.",
  "provider:disputes": "Disputes|Review bookings with an open dispute.",
  "provider:messages": "Messages|Communicate with your customers about their projects.",
  "provider:notifications": "Notifications|Stay updated on bookings and account activity.",
  "provider:transactions": "Payment Records|Review booking amounts and recorded payment activity.",
  "provider:earnings": "Earnings Overview|Review agreed booking value and your expected creator share.",
  "provider:balances": "Outstanding Balances|Review unpaid balances recorded against your bookings.",
  "provider:commission": "Pixora Commission|Review the expected Pixora commission on your bookings.",
  "provider:profile": "My Profile|Manage your personal account information.",
  "provider:verification": "Verification Status|Track your provider verification progress and requirements.",
  "provider:settings": "Account Settings|Manage your account preferences and security.",
  "provider:help": "Help & Support|Get help with your Pixora account or a booking.",
  "admin:admin-analytics": "Platform Analytics|Monitor marketplace activity and performance metrics.",
  "admin:bookings": "Marketplace Bookings|Review booking activity, status and agreement records.",
  "admin:admin-users": "Users & Verification|Manage customer accounts and review creator verification submissions.",
  "admin:admin-categories": "Categories|Manage the service categories available across Pixora.",
  "admin:admin-reviews": "Reviews & Portfolio Moderation|Review customer feedback and moderate portfolio content.",
  "admin:admin-disputes": "Disputes & Trust|Review customer-provider disputes and trust reports.",
  "admin:admin-transactions": "Payment Records|Review recorded payment activity and booking accounting records.",
};

const getDashboardHeader = (role: Role, view: WorkspaceView, tab: DashboardTab) => {
  const key = role === "admin" ? `admin:${tab}` : `${role}:${view}`;
  const fallbackTitle = role === "admin" ? adminTabs.find((item) => item.id === tab)?.label || "Dashboard" : dashboardViewLabel(view);
  const fallback = `${fallbackTitle}|Manage this area of your Pixora workspace.`;
  const [title, description] = (dashboardDescriptions[key] || (role === "customer" && view === "overview" ? dashboardDescriptions.customer : role === "provider" && view === "overview" ? dashboardDescriptions.provider : fallback)).split("|");
  return { title, description };
};

const DashboardPage = () => {
  const reduceMotion = useReducedMotion();
  const { user, isLoading, logout } = useAuth();
  const { notifications, markRead, markAllRead } = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();
  const role: Role = user?.role || "customer";
  const allowedViews: WorkspaceView[] = role === "provider" ? ["overview", "studio", "services", "portfolio", "availability", "requests", "bookings", "active", "completed", "cancelled", "disputes", "transactions", "earnings", "balances", "commission", "messages", "notifications", "profile", "verification", "settings", "help"] : ["overview", "discover", "bookings", "pending", "active", "completed", "cancelled", "disputes", "messages", "notifications", "transactions", "balances", "profile", "settings", "help"];
  const viewParam = searchParams.get("view") as WorkspaceView | null;
  const activeView: WorkspaceView = viewParam && allowedViews.includes(viewParam) ? viewParam : "overview";
  const navigateView = (view: WorkspaceView) => {
    const params = new URLSearchParams(searchParams);
    params.set("view", view);
    const updateView = () => setSearchParams(params, { replace: true });
    updateView();
  };
  const activeTab: DashboardTab = role === "admin" ? (searchParams.get("tab") as DashboardTab || "admin-analytics") : activeView;
  const pageHeader = getDashboardHeader(role, activeView, activeTab);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>(
    [],
  );
  const [analyticsLoaded, setAnalyticsLoaded] = useState(false);
  const [transactionsLoaded, setTransactionsLoaded] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
  const { bookings, loading, error, refetch } = useBookings(Boolean(user));

  useEffect(() => {
    if (activeTab === "admin-analytics") {
      const loadAnalytics = async () => {
        try {
          const response = await adminGetAnalytics();
          if (response instanceof Error) throw response;
          setAnalytics(response.data);
        } catch {
          setAnalytics(null);
        } finally {
          setAnalyticsLoaded(true);
        }
      };
      void loadAnalytics();
    }
    if (activeTab === "admin-transactions" || activeTab === "transactions") {
      const loadTransactions = async () => {
        try {
          const response = await paymentListTransactions();
          if (response instanceof Error) throw response;
          setTransactions(response.data);
        } catch {
          setTransactions([]);
        } finally {
          setTransactionsLoaded(true);
        }
      };
      void loadTransactions();
    }
  }, [activeTab]);

  const openMessages = (conversationId?: string) => {
    if (conversationId) {
      searchParams.set("conversation", conversationId);
    }
    navigateView("messages");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-pixora-dark text-white grid place-items-center">
        Loading Pixora workspace…
      </div>
    );
  }
  if (!user) return null;

  return (
    <div className={`min-h-screen bg-pixora-dark text-white ${role !== "admin" ? "flex" : "md:flex"}`}>
      {role !== "admin" && <DashboardSidebar role={role} view={activeView} onNavigate={navigateView} />}
      {role === "admin" && <header className="border-b border-pixora-border bg-pixora-card/80 px-4 py-5 sm:px-8 md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 md:h-full md:justify-start">
          <div>
            <p className="text-xs uppercase tracking-widest text-pixora-gold">
              {role === "admin" ? "Pixora Admin" : `${role} workspace`}
            </p>
            <p className="mt-1 text-2xl font-bold">
              {role === "admin" ? "Administration" : `Welcome, ${user.fullName}`}
            </p>
          </div>
            <nav className="flex flex-wrap gap-2 md:flex-col md:items-stretch md:pt-8" aria-label="Admin sections">
            {adminTabs.map((tab) => (
              <motion.button
                key={tab.id}
                type="button"
                onClick={() => { const params = new URLSearchParams(searchParams); params.set("tab", tab.id); setSearchParams(params, { replace: true }); }}
                whileHover={reduceMotion ? undefined : { x: 2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                className={`relative rounded-xl px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? "text-black"
                    : "border border-pixora-border text-gray-300 hover:border-pixora-gold/50"
                }`}
              >
                {activeTab === tab.id && <motion.span layoutId="admin-active-nav" className="absolute inset-0 rounded-xl bg-pixora-gold" transition={{ duration: reduceMotion ? 0 : 0.18 }} />}
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            ))}
          </nav>
            {role === "admin" && <button type="button" onClick={() => void logout()} className="mt-auto rounded-xl border border-pixora-border px-3 py-2 text-left text-xs text-gray-300 hover:border-pixora-gold/50">Sign out · {user.fullName}</button>}
        </div>
      </header>}

      <main className={`min-w-0 flex-1 p-4 ${role === "admin" ? "pt-4 sm:p-8 mx-auto max-w-7xl" : "pt-16 sm:p-8 sm:pt-16 lg:pt-8"}`}>
        <PageTransition pageKey={`${role}-${role === "admin" ? activeTab : activeView}`}>
        <DashboardPageHeader workspace={role === "admin" ? "PIXORA ADMINISTRATION" : `${role} workspace`} title={pageHeader.title} description={pageHeader.description} />
        {role !== "admin" && activeView === "overview" && <Overview role={role} bookings={bookings} loading={loading} error={error} notifications={notifications} onNavigate={navigateView} onOpenMessages={openMessages} />}
        {activeTab === "discover" && role === "customer" && (
          <ProviderGrid dashboardMode onSelectProvider={setSelectedProvider} />
        )}
        {((role === "admin" && activeTab === "bookings") || (role !== "admin" && ["bookings", "pending", "active", "completed", "cancelled", "disputes", "balances", "requests"].includes(activeView))) && (
          <>
            {loading && (
              <p className="mb-4 text-sm text-gray-400">Loading bookings…</p>
            )}
            {error && (
              <p className="mb-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">
                {error}
              </p>
            )}
            <BookingsPanel
              role={role}
              bookings={activeView === "balances" ? bookings.filter((booking) => booking.outstandingAmountMinor > 0) : bookings}
              onRefresh={refetch}
              onOpenChat={openMessages}
              onDiscover={() => navigateView("discover")}
              statusFilter={activeView === "pending" || activeView === "requests" ? "pending" : activeView === "active" ? "active" : activeView === "completed" ? "completed" : activeView === "cancelled" ? "cancelled" : activeView === "disputes" ? "disputed" : "all"}
            />
          </>
        )}
        {activeTab === "messages" && (
          <MessagingPanel
            initialConversationId={searchParams.get("conversation")}
          />
        )}
        {role === "provider" && ["studio", "services", "portfolio", "availability"].includes(activeView) && <ProviderStudioPanel view={activeView === "services" ? "services" : activeView === "portfolio" ? "portfolio" : activeView === "availability" ? "availability" : "overview"} onNavigate={(view) => navigateView(view)} />}
        {(activeTab === "profile" || activeView === "settings") && <ProfileSettingsPanel />}
        {role === "provider" && activeView === "verification" && <ProviderStudioPanel view="verification" onNavigate={(view) => navigateView(view)} />}
        {activeTab === "notifications" && (
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:border-pixora-gold/50"
              >
                Mark all read
              </button>
            </div>
            {notifications.length === 0 && (
              <p className="rounded-xl border border-white/10 p-6 text-sm text-gray-400">
                You have no notifications yet.
              </p>
            )}
            <StaggerContainer className="space-y-3">
            {notifications.map((notification) => (
              <StaggerItem key={notification._id}>
              <button
                type="button"
                onClick={() =>
                  !notification.isRead && void markRead(notification._id)
                }
                className="block w-full rounded-xl border border-white/10 bg-pixora-card p-4 text-left hover:border-pixora-gold/30"
              >
                <span className="font-semibold">{notification.title}</span>
                {!notification.isRead && (
                  <span className="ml-2 text-xs text-pixora-gold">New</span>
                )}
                <p className="mt-1 text-sm text-gray-400">
                  {notification.message}
                </p>
              </button>
              </StaggerItem>
            ))}
            </StaggerContainer>
          </section>
        )}
        {role !== "admin" && ["earnings", "balances", "commission"].includes(activeView) && <FinancialSummary bookings={bookings.filter((booking) => activeView !== "balances" || booking.outstandingAmountMinor > 0)} loading={loading} error={error} view={activeView} />}
        {role !== "admin" && activeView === "help" && <section className="rounded-2xl border border-pixora-border bg-pixora-card p-6"><h2 className="text-lg font-semibold">Contact Pixora Support</h2><p className="mt-2 text-sm text-gray-400">Reach the support team for help with your account or a booking.</p><a href="/contact" className="mt-4 inline-flex rounded-lg bg-pixora-gold px-4 py-2 text-sm font-semibold text-black">Contact support</a></section>}
        {activeTab === "admin-users" && role === "admin" && (
          <AdminConsolePanel mode="users" />
        )}
        {activeTab === "admin-categories" && role === "admin" && (
          <AdminConsolePanel mode="categories" />
        )}
        {activeTab === "admin-disputes" && role === "admin" && (
          <AdminConsolePanel mode="disputes" />
        )}
        {activeTab === "admin-reviews" && role === "admin" && (
          <AdminConsolePanel mode="reviews" />
        )}
        {activeTab === "admin-analytics" && role === "admin" && (
          <section className="space-y-4">
            {!analyticsLoaded && (
              <p className="text-sm text-gray-400">Loading analytics…</p>
            )}
            {analyticsLoaded && !analytics && (
              <p className="text-sm text-rose-300">
                Analytics could not be loaded.
              </p>
            )}
            {analytics && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Users", analytics.users.total],
                  ["Providers", analytics.users.providers],
                  ["Verified providers", analytics.providers.verified],
                  ["Bookings", analytics.bookings.total],
                  ["Completed bookings", analytics.bookings.completed],
                  ["Open disputes", analytics.trustAndSafety.openDisputes],
                  [
                    "Moderation flags",
                    analytics.trustAndSafety.pendingModerationFlags,
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/10 bg-pixora-card p-5"
                  >
                    <p className="text-xs text-gray-400">{label}</p>
                    <p className="mt-2 text-2xl font-bold">{value}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-gray-500">
              Financial totals are platform records. Direct payments are paid
              between customers and providers; Pixora does not hold or release
              funds.
            </p>
          </section>
        )}
        {(activeTab === "admin-transactions" ||
          activeTab === "transactions") && (
          <section className="space-y-4">
            {!transactionsLoaded && (
              <p className="text-sm text-gray-400">Loading records…</p>
            )}
            {transactionsLoaded && transactions.length === 0 && (
              <p className="rounded-xl border border-white/10 p-6 text-sm text-gray-400">
                No payment declarations recorded.
              </p>
            )}
            {transactions.map((transaction) => (
              <div
                key={transaction._id}
                className="flex flex-col justify-between gap-2 rounded-xl border border-white/10 bg-pixora-card p-4 sm:flex-row"
              >
                <div>
                  <p className="font-semibold">
                    {transaction.bookingReference} ·{" "}
                    {transaction.type.replace(/_/g, " ")}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {transaction.paymentMethod === "direct"
                      ? "Paid directly between customer and provider; PIXORA records the declaration."
                      : "Legacy secured-payment record; not evidence of custody or payout."}
                  </p>
                </div>
                <div className="text-sm sm:text-right">
                  <p>
                    {(transaction.amountMinor / 100).toLocaleString("en-NG", {
                      style: "currency",
                      currency: transaction.currency,
                    })}
                  </p>
                  <p className="text-xs text-gray-400">{transaction.status}</p>
                </div>
              </div>
            ))}
          </section>
        )}
        </PageTransition>
      </main>
      <AnimatePresence mode="wait">
        {selectedProvider && <ProviderModal key={selectedProvider.id} provider={selectedProvider} onClose={() => setSelectedProvider(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default DashboardPage;
