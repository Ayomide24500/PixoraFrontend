import { createBrowserRouter } from "react-router-dom";

import MainLayout from "@/layouts/MainLayout";
import Homepage from "@/pages/HomePage";
import OnboardingPage from "@/components/onBoarding/OnboardPage";
import DashboardPage from "@/pages/DashboardPage/DashboardPage";
import VerifyEmailPage from "@/pages/Auth/VerifyEmailPage";
import ResetPasswordPage from "@/pages/Auth/ResetPasswordPage";
import ContactPage from "@/pages/ContactPage";
import ProtectedRoute from "@/components/ProtectedRoute";
import AdminLoginPage from "@/pages/Auth/AdminLoginPage";

export const mainRouter = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Homepage />,
      },
      {
        path: "contact",
        element: <ContactPage />,
      },
    ],
  },
  {
    path: "/verify-email",
    element: <VerifyEmailPage />,
  },
  {
    path: "/reset-password/:token",
    element: <ResetPasswordPage />,
  },
  {
    path: "/onboarding",
    element: (
      <ProtectedRoute>
        <OnboardingPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute allowedRoles={["customer", "provider"]}>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  { path: "/admin/login", element: <AdminLoginPage /> },
  { path: "/admin/dashboard", element: <ProtectedRoute allowedRoles={["admin"]}><DashboardPage /></ProtectedRoute> },
]);
