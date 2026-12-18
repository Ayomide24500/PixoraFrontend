import React, { useState } from "react";
import { Lock, Save, User } from "lucide-react";
import { useSnackbar } from "notistack";
import { authUpdateMe, authChangePassword } from "@/api";
import { getApiErrorMessage } from "@/api/client";
import { useAuth } from "@/context/AuthContext";

const ProfileSettingsPanel: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { enqueueSnackbar } = useSnackbar();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [location, setLocation] = useState(user?.location || "");
  const [budgetPreference, setBudgetPreference] = useState(
    user?.budgetPreference || "",
  );
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const apiResult1 = await authUpdateMe({
        fullName,
        phone: phone || undefined,
        location,
        budgetPreference,
      });
      if (apiResult1 instanceof Error) throw apiResult1;
      await refreshUser();
      enqueueSnackbar("Account settings saved!", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const apiResult2 = await authChangePassword({
        currentPassword,
        newPassword,
      });
      if (apiResult2 instanceof Error) throw apiResult2;
      setCurrentPassword("");
      setNewPassword("");
      enqueueSnackbar("Password updated successfully!", { variant: "success" });
    } catch (err) {
      enqueueSnackbar(getApiErrorMessage(err), { variant: "error" });
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-4"
      >
        <h3 className="font-bold text-base flex items-center gap-2">
          <User size={16} className="text-[#E2BE58]" /> Profile Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Typical Budget Preference
            </label>
            <input
              type="text"
              value={budgetPreference}
              onChange={(e) => setBudgetPreference(e.target.value)}
              placeholder="e.g. ₦100,000 - ₦250,000"
              className="form-control text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#E2BE58] text-black font-bold text-xs inline-flex items-center gap-2"
        >
          <Save size={14} /> {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-white/[0.08] bg-[#11120F] p-5 sm:p-6 space-y-4"
      >
        <h3 className="font-bold text-base flex items-center gap-2">
          <Lock size={16} className="text-[#E2BE58]" /> Change Password
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="form-control text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="form-control text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={changingPw}
          className="px-5 py-2.5 rounded-xl border border-[#E2BE58]/40 text-[#E2BE58] font-bold text-xs"
        >
          {changingPw ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
};

export default ProfileSettingsPanel;
