import { useState, useRef, useEffect } from "react";
import {
  User,
  FileText,
  Calendar,
  Camera,
  KeyRound,
  Pencil,
  X,
  Minus,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import useSubmitLock from "../../hooks/useSubmitLock";
import PasswordInput from "../../components/common/PasswordInput";
import { isValidEmail, isValidPassword } from "../../utils/validation";

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() || "")
    .slice(0, 2)
    .join("");
}

function createZoomedImageBlob(dataUrl, zoom, outputSize = 400) {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas context unavailable"));
        return;
      }

      // Match CSS object-cover + scale(zoom) centered crop
      const baseScale = Math.max(
        outputSize / img.naturalWidth,
        outputSize / img.naturalHeight
      );
      const drawWidth = img.naturalWidth * baseScale * zoom;
      const drawHeight = img.naturalHeight * baseScale * zoom;
      const dx = (outputSize - drawWidth) / 2;
      const dy = (outputSize - drawHeight) / 2;

      ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Unable to export image"));
          }
        },
        "image/jpeg",
        0.92
      );
    };

    img.onerror = () => reject(new Error("Unable to load preview image"));
    img.src = dataUrl;
  });
}

function MyAccount() {
  const { user: authUser, updateUser } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Account navigation
  const [accountTab, setAccountTab] = useState("profile");
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Profile form
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");

  // Fetch profile information from backend
  useEffect(() => {
    let active = true;

    api
      .get("/users/profile")
      .then((response) => {
        if (!active) return;

        const profile = response.data.user;
        const createdDate = new Date(profile.accountCreated);

        setUser({
          fullName: profile.fullName,
          email: profile.email,
          memberSince: createdDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          }),
          accountCreated: createdDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          }),
          notesCount: profile.notesCount,
          avatarUrl: profile.profilePicture || null,
          avatarZoom: 1,
        });
        setNameInput(profile.fullName);
        setEmailInput(profile.email);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Failed to fetch profile:", error);
        toast.error("Unable to load profile information.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Profile photo
  const fileInputRef = useRef(null);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedPhotoFile, setSelectedPhotoFile] = useState(null);
  const [tempPhotoUrl, setTempPhotoUrl] = useState(null);
  const [tempZoom, setTempZoom] = useState(1);

  // Password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const { isSubmitting: isSavingPhoto, run: runSavePhoto } =
    useSubmitLock();
  const { isSubmitting: isRemovingPhoto, run: runRemovePhoto } =
    useSubmitLock();
  const { isSubmitting: isSavingProfile, run: runSaveProfile } =
    useSubmitLock();
  const { isSubmitting: isUpdatingPassword, run: runUpdatePassword } =
    useSubmitLock();

  const initials = user ? getInitials(user.fullName) : "";

  const handleCameraClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setSelectedPhotoFile(file);
      setTempPhotoUrl(reader.result);
      setTempZoom(1);
      setIsPhotoModalOpen(true);
    };

    reader.onerror = () => {
      toast.error("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSavePhoto = () => {
    if (!tempPhotoUrl) return;

    runSavePhoto(async () => {
      try {
        let uploadFile = selectedPhotoFile;

        try {
          const croppedBlob = await createZoomedImageBlob(
            tempPhotoUrl,
            tempZoom
          );
          uploadFile = new File([croppedBlob], "profile-picture.jpg", {
            type: "image/jpeg",
          });
        } catch {
          // Fall back to the original selected file if canvas processing fails
        }

        if (!uploadFile) {
          toast.error("Please select a valid image file.");
          return;
        }

        const formData = new FormData();
        formData.append("profilePicture", uploadFile);

        const response = await api.put("/users/profile-picture", formData);
        const updatedProfile = response.data.user;

        setUser((previousUser) => ({
          ...previousUser,
          avatarUrl: updatedProfile.profilePicture || null,
          avatarZoom: 1,
        }));

        updateUser({
          ...authUser,
          profilePicture: updatedProfile.profilePicture,
        });

        setIsPhotoModalOpen(false);
        setSelectedPhotoFile(null);
        setTempPhotoUrl(null);
        setTempZoom(1);

        toast.success("Profile photo updated.");
      } catch (error) {
        console.error("Failed to upload profile photo:", error);

        toast.error(
          error.response?.data?.message || "Unable to update profile photo."
        );
      }
    });
  };

  const handleRemovePhoto = () => {
    runRemovePhoto(async () => {
      try {
        await api.delete("/users/profile-picture");

        setUser((previousUser) => ({
          ...previousUser,
          avatarUrl: null,
          avatarZoom: 1,
        }));

        updateUser({ ...authUser, profilePicture: "" });

        setSelectedPhotoFile(null);
        setTempPhotoUrl(null);
        setTempZoom(1);
        setIsPhotoModalOpen(false);

        toast.success("Profile photo removed.");
      } catch (error) {
        console.error("Failed to remove profile photo:", error);

        toast.error(
          error.response?.data?.message || "Unable to remove profile photo."
        );
      }
    });
  };

  const closePhotoModal = () => {
    if (isSavingPhoto) return;
    setIsPhotoModalOpen(false);
    setSelectedPhotoFile(null);
    setTempPhotoUrl(null);
    setTempZoom(1);
  };

  const startEditingProfile = () => {
    setNameInput(user.fullName);
    setEmailInput(user.email);
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();

    runSaveProfile(async () => {
      if (!nameInput.trim()) {
        toast.error("Full name cannot be empty.");
        return;
      }

      if (!isValidEmail(emailInput)) {
        toast.error("Please enter a valid email address.");
        return;
      }

      try {
        const response = await api.put("/users/profile", {
          fullName: nameInput.trim(),
          email: emailInput.trim(),
        });

        const updatedProfile = response.data.user;

        setUser((previousUser) => ({
          ...previousUser,
          fullName: updatedProfile.fullName,
          email: updatedProfile.email,
        }));

        updateUser({ ...authUser, ...updatedProfile });
        setIsEditingProfile(false);

        toast.success("Profile information saved.");
      } catch (error) {
        console.error("Failed to update profile:", error);

        toast.error(
          error.response?.data?.message || "Unable to update profile."
        );
      }
    });
  };

  const cancelProfileEdit = () => {
    if (isSavingProfile) return;
    setNameInput(user.fullName);
    setEmailInput(user.email);
    setIsEditingProfile(false);
  };

  const handleUpdatePassword = (e) => {
    e.preventDefault();

    runUpdatePassword(async () => {
      if (!currentPassword) {
        toast.error("Please enter your current password.");
        return;
      }

      if (!isValidPassword(newPassword)) {
        toast.error(
          "Password must be at least 8 characters and include a number."
        );
        return;
      }

      if (newPassword !== confirmPassword) {
        toast.error("New passwords do not match.");
        return;
      }

      try {
        await api.put("/users/change-password", {
          currentPassword,
          newPassword,
          confirmPassword,
        });

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        toast.success("Password updated successfully.");
      } catch (error) {
        console.error("Failed to update password:", error);

        toast.error(
          error.response?.data?.message || "Unable to update password."
        );
      }
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-sm text-[#64748B]">
        Loading your account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-sm text-[#64748B]">
        Unable to load account information. Please refresh the page.
      </div>
    );
  }

  const passwordInputClass =
    "w-full pl-3.5 pr-10 py-2.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10";
  const passwordToggleClass =
    "absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]";

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-6 lg:p-8">
      {/* Hidden Image Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Page Heading */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
          My Account
        </h1>

        <p className="text-sm text-[#64748B] mt-1">
          Manage your profile details and password.
        </p>
      </div>

      {/* Main Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-4 space-y-4">
          {/* Profile Summary Card */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm">
            {/* Profile Picture */}
            <div className="relative w-16 h-16 mb-4">
              {user.avatarUrl ? (
                <div className="w-16 h-16 rounded-full overflow-hidden border border-[#E2E8F0]">
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName}
                    style={{ transform: `scale(${user.avatarZoom})` }}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-semibold text-xl flex items-center justify-center">
                  {initials}
                </div>
              )}

              <button
                type="button"
                onClick={handleCameraClick}
                disabled={isSavingPhoto || isRemovingPhoto}
                title="Change profile photo"
                className="w-6 h-6 rounded-full bg-white border border-[#E2E8F0] shadow-sm text-[#64748B] hover:text-[#2563EB] hover:border-blue-300 flex items-center justify-center absolute -bottom-0.5 -right-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Camera size={14} />
              </button>
            </div>

            {user.avatarUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={isRemovingPhoto || isSavingPhoto}
                className="text-xs font-medium text-red-600 hover:text-red-700 mb-3 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemovingPhoto ? "Removing..." : "Remove Photo"}
              </button>
            )}

            <h2 className="text-base font-semibold text-[#0F172A]">
              {user.fullName}
            </h2>

            <p className="text-xs text-[#64748B] mt-0.5 break-all">
              {user.email}
            </p>

            {/* Account Statistics */}
            <div className="border-t border-[#F1F5F9] mt-5 pt-4 space-y-3 text-xs text-[#64748B]">
              <div className="flex items-center gap-2.5">
                <Calendar size={16} className="text-[#94A3B8]" />
                <span>Member since {user.memberSince}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <FileText size={16} className="text-[#94A3B8]" />
                <span>{user.notesCount} notes saved</span>
              </div>
            </div>
          </div>

          {/* Account Navigation */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-2 shadow-sm space-y-1">
            <button
              type="button"
              onClick={() => setAccountTab("profile")}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                accountTab === "profile"
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <User size={17} />
              Profile
            </button>

            <button
              type="button"
              onClick={() => {
                setAccountTab("password");
                setIsEditingProfile(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                accountTab === "password"
                  ? "bg-[#EFF6FF] text-[#2563EB]"
                  : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <KeyRound size={17} />
              Change password
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-8">
          {accountTab === "profile" ? (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm">
              {/* Profile Card Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F1F5F9]">
                <div>
                  <h2 className="text-base font-semibold text-[#0F172A]">
                    Profile information
                  </h2>

                  <p className="text-xs text-[#64748B] mt-1">
                    Your name and email are used across your workspace.
                  </p>
                </div>

                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={startEditingProfile}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#2563EB] px-2.5 py-1.5 rounded-lg hover:bg-[#F8FAFC] transition-colors"
                  >
                    <Pencil size={14} />
                    Edit profile
                  </button>
                )}
              </div>

              {!isEditingProfile ? (
                <div className="divide-y divide-[#F1F5F9] text-sm">
                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="text-[#64748B]">Full name</span>

                    <span className="sm:col-span-2 font-medium text-[#0F172A]">
                      {user.fullName}
                    </span>
                  </div>

                  <div className="py-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="text-[#64748B]">Email address</span>

                    <span className="sm:col-span-2 font-medium text-[#0F172A] break-all">
                      {user.email}
                    </span>
                  </div>

                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <span className="text-[#64748B]">Account created</span>

                    <span className="sm:col-span-2 font-medium text-[#0F172A]">
                      {user.accountCreated}
                    </span>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSaveProfile}
                  className="pt-5 space-y-5"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                        Full name
                      </label>

                      <input
                        type="text"
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                        Email address
                      </label>

                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E2E8F0] rounded-lg text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/10"
                      />
                    </div>
                  </div>

                  <div className="sm:w-1/2 sm:pr-2">
                    <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                      Account created
                    </label>

                    <input
                      type="text"
                      disabled
                      value={user.accountCreated}
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-sm text-[#94A3B8] cursor-not-allowed"
                    />

                    <p className="text-[11px] text-[#94A3B8] mt-1">
                      This can't be changed.
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={cancelProfileEdit}
                      disabled={isSavingProfile}
                      className="px-4 py-2.5 bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={isSavingProfile}
                      className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSavingProfile ? "Saving..." : "Save changes"}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            /* CHANGE PASSWORD TAB */
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-sm">
              <div className="pb-5 border-b border-[#F1F5F9]">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  Change password
                </h2>

                <p className="text-xs text-[#64748B] mt-1">
                  Use at least 8 characters, including a number.
                </p>
              </div>

              <form
                onSubmit={handleUpdatePassword}
                className="pt-5 space-y-4"
              >
                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    Current password
                  </label>

                  <PasswordInput
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    inputClassName={passwordInputClass}
                    buttonClassName={passwordToggleClass}
                    iconSize={16}
                    toggleAriaLabel="Toggle current password visibility"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    New password
                  </label>

                  <PasswordInput
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    inputClassName={passwordInputClass}
                    buttonClassName={passwordToggleClass}
                    iconSize={16}
                    toggleAriaLabel="Toggle new password visibility"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#334155] mb-1.5">
                    Confirm new password
                  </label>

                  <PasswordInput
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    inputClassName={passwordInputClass}
                    buttonClassName={passwordToggleClass}
                    iconSize={16}
                    toggleAriaLabel="Toggle confirm password visibility"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isUpdatingPassword ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* PROFILE PHOTO MODAL */}
      {isPhotoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="animate-modal-in bg-white rounded-2xl shadow-xl border border-[#E2E8F0] w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-base font-semibold text-[#0F172A]">
                Adjust your image
              </h3>

              <button
                type="button"
                onClick={closePhotoModal}
                disabled={isSavingPhoto}
                className="text-[#94A3B8] hover:text-[#475569] p-1 rounded-lg hover:bg-[#F1F5F9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-44 h-44 rounded-full overflow-hidden border-2 border-[#F1F5F9] shadow-inner bg-[#F1F5F9] flex items-center justify-center">
                {tempPhotoUrl && (
                  <img
                    src={tempPhotoUrl}
                    alt="Profile preview"
                    style={{ transform: `scale(${tempZoom})` }}
                    className="w-full h-full object-cover transition-transform duration-150"
                  />
                )}
              </div>

              <div className="w-full max-w-xs flex items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={() =>
                    setTempZoom((zoom) =>
                      Math.max(1, Number((zoom - 0.1).toFixed(2)))
                    )
                  }
                  disabled={tempZoom <= 1}
                  aria-label="Zoom out"
                  className="text-[#64748B] hover:text-[#0F172A] disabled:opacity-40 p-1"
                >
                  <Minus size={17} />
                </button>

                <input
                  type="range"
                  min="1"
                  max="2.2"
                  step="0.05"
                  value={tempZoom}
                  onChange={(e) => setTempZoom(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />

                <button
                  type="button"
                  onClick={() =>
                    setTempZoom((zoom) =>
                      Math.min(2.2, Number((zoom + 0.1).toFixed(2)))
                    )
                  }
                  disabled={tempZoom >= 2.2}
                  aria-label="Zoom in"
                  className="text-[#64748B] hover:text-[#0F172A] disabled:opacity-40 p-1"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 mt-8">
              <button
                type="button"
                onClick={closePhotoModal}
                disabled={isSavingPhoto}
                className="px-4 py-2.5 bg-white border border-[#E2E8F0] hover:bg-[#F8FAFC] text-[#475569] text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSavePhoto}
                disabled={isSavingPhoto}
                className="px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-medium rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingPhoto ? "Saving..." : "Save changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyAccount;
