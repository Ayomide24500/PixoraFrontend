import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSnackbar } from "notistack";
import OnboardingScreen from "./OnboardingScreen";
import type { CustomerProfile, ProviderProfile, Role } from "@/types";
import { useAuth } from "@/context/AuthContext";
import {
  authUpdateMe,
  providerUpsertMyProfile,
  providerSubmitVerification,
} from "@/api";
import { getApiErrorMessage } from "@/api/client";

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const { user, refreshUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const initialRole: Role =
    user?.role || (localStorage.getItem("pixora_role") as Role) || "customer";

  const handleComplete = async (data: {
    role: Role;
    profile: CustomerProfile | ProviderProfile;
    idFile?: File | null;
  }) => {
    setSubmitting(true);
    try {
      if (data.role === "customer") {
        const cust = data.profile as CustomerProfile;
        const apiResult1 = await authUpdateMe({
          fullName: cust.fullName || user?.fullName,
          phone: cust.phone || undefined,
          location: cust.location,
          preferredCategories: cust.preferredCategories,
          budgetPreference: cust.budgetPreference,
        });
        if (apiResult1 instanceof Error) throw apiResult1;
      } else {
        const prov = data.profile as ProviderProfile;
        const locParts = prov.location
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const city = locParts[0] || "Lagos";
        const state = locParts[1] || city;

        const apiResult2 = await providerUpsertMyProfile({
          businessName: prov.businessName || user?.fullName,
          phone: prov.phone || undefined,
          bio: prov.bio,
          categoryIds: prov.primaryCategory ? [prov.primaryCategory] : [],
          country: "Nigeria",
          state,
          city,
          area: city,
          priceRangeMin: Number(prov.hourlyRate) || 0,
          priceRangeMax: Math.max(
            Number(prov.hourlyRate) || 0,
            (Number(prov.hourlyRate) || 0) * 3,
          ),
          equipment: prov.equipment,
          providerTermsAccepted: Boolean(prov.providerTermsAccepted),
          providerTermsVersion: prov.providerTermsVersion || "v1.0",
        });
        if (apiResult2 instanceof Error) throw apiResult2;

        if (data.idFile) {
          try {
            const fd = new FormData();
            fd.append("document", data.idFile);
            fd.append("idDocumentType", prov.idType || "National ID (NIN)");
            const apiResult3 = await providerSubmitVerification(fd);
            if (apiResult3 instanceof Error) throw apiResult3;
          } catch (uploadErr) {
            enqueueSnackbar(
              `Profile saved, but ID document upload needs Cloudinary config: ${getApiErrorMessage(
                uploadErr,
              )}`,
              { variant: "warning" },
            );
          }
        }
      }

      await refreshUser();
      enqueueSnackbar("Profile setup complete!", { variant: "success" });
      navigate("/dashboard");
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSkip = () => {
    navigate("/dashboard");
  };

  return (
    <OnboardingScreen
      initialRole={initialRole}
      onComplete={handleComplete}
      onSkip={handleSkip}
      submitting={submitting}
    />
  );
};

export default OnboardingPage;
