"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  LockKeyhole,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import ProfileAvatar from "@/components/profile/ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import {
  changePassword,
  updateProfile,
  uploadProfilePhoto,
} from "@/services/profileService";

const inputClassName =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-violet-400";
const MAX_PHOTO_SIZE = 2 * 1024 * 1024;
const supportedPhotoTypes = ["image/jpeg", "image/png", "image/webp"];

export default function ProfilePage() {
  const { user, loading, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const [name, setName] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const profileName = name ?? user?.name ?? "";

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");
    setSavingProfile(true);

    try {
      const response = await updateProfile({ name: profileName });
      updateUser(response.user);
      setName(response.user.name);
      setProfileMessage(response.message);
    } catch (error) {
      setProfileError(
        error.response?.data?.message || "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhotoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setPhotoMessage("");
    setPhotoError("");

    if (!supportedPhotoTypes.includes(file.type)) {
      setPhotoError("Choose a JPEG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("Profile photos must be 2 MB or smaller.");
      return;
    }

    setUploadingPhoto(true);

    try {
      const response = await uploadProfilePhoto(file);
      updateUser(response.user);
      setPhotoMessage(response.message);
    } catch (error) {
      setPhotoError(
        error.response?.data?.message || "Unable to upload your photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await changePassword({
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage(response.message);
    } catch (error) {
      setPasswordError(
        error.response?.data?.message || "Unable to change your password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center gap-3 bg-slate-950 text-white">
        <Loader2 className="animate-spin text-violet-400" />
        Loading your profile...
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 bg-slate-950 px-5 text-center text-white">
        <p className="text-slate-300">Please sign in to manage your profile.</p>
        <Link
          href="/login"
          className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
        >
          Go to sign in
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-950 px-5 py-8 text-white sm:px-8 sm:py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-7 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-violet-300"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
            Account
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Profile & security
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Keep your account details current and protect access to your
            workspace.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
          <section className="h-fit rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex flex-col items-center text-center">
              <ProfileAvatar
                user={user}
                size={96}
                className="text-3xl ring-4 ring-violet-500/10"
              />
              <h2 className="mt-4 text-lg font-semibold">{user.name}</h2>
              <p className="mt-1 max-w-full truncate text-sm text-slate-400">
                {user.email}
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                <ShieldCheck size={14} />
                Account protected
              </span>
            </div>

            <div className="mt-6 border-t border-slate-800 pt-5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="sr-only"
                aria-label="Choose a profile photo"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPhoto}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Camera size={17} />
                )}
                {uploadingPhoto ? "Uploading..." : "Change profile photo"}
              </button>
              <p className="mt-2 text-center text-xs text-slate-500">
                JPEG, PNG, or WebP · up to 2 MB
              </p>
              {photoMessage && (
                <p role="status" className="mt-3 text-center text-xs text-emerald-300">
                  {photoMessage}
                </p>
              )}
              {photoError && (
                <p role="alert" className="mt-3 text-center text-xs text-red-300">
                  {photoError}
                </p>
              )}
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-300">
                  <UserRound size={19} />
                </div>
                <div>
                  <h2 className="font-semibold">Personal information</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Update the name shown across your account.
                  </p>
                </div>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4">
                <label className="block text-sm font-medium text-slate-300">
                  Full name
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    minLength={2}
                    maxLength={50}
                    required
                    value={profileName}
                    onChange={(event) => setName(event.target.value)}
                    className={`${inputClassName} mt-2`}
                  />
                </label>

                <label className="block text-sm font-medium text-slate-300">
                  Email address
                  <span className="relative mt-2 block">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="email"
                      value={user.email}
                      readOnly
                      className={`${inputClassName} cursor-not-allowed pl-10 text-slate-400`}
                    />
                  </span>
                  <span className="mt-1.5 block text-xs font-normal text-slate-500">
                    Email changes are not available in profile settings.
                  </span>
                </label>

                {profileMessage && (
                  <p role="status" className="text-sm text-emerald-300">
                    {profileMessage}
                  </p>
                )}
                {profileError && (
                  <p role="alert" className="text-sm text-red-300">
                    {profileError}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile || profileName.trim().length < 2}
                    className="profile-primary-action inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {savingProfile ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    {savingProfile ? "Saving..." : "Save profile"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-300">
                  <LockKeyhole size={19} />
                </div>
                <div>
                  <h2 className="font-semibold">Change password</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Use your current password to set a new one.
                  </p>
                </div>
              </div>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <label className="block text-sm font-medium text-slate-300">
                  Current password
                  <input
                    type="password"
                    name="currentPassword"
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    className={`${inputClassName} mt-2`}
                  />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm font-medium text-slate-300">
                    New password
                    <input
                      type="password"
                      name="newPassword"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      className={`${inputClassName} mt-2`}
                    />
                  </label>
                  <label className="block text-sm font-medium text-slate-300">
                    Confirm new password
                    <input
                      type="password"
                      name="confirmPassword"
                      autoComplete="new-password"
                      minLength={8}
                      required
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      className={`${inputClassName} mt-2`}
                    />
                  </label>
                </div>
                <p className="text-xs text-slate-500">
                  Your new password must be at least 8 characters.
                </p>

                {passwordMessage && (
                  <p role="status" className="text-sm text-emerald-300">
                    {passwordMessage}
                  </p>
                )}
                {passwordError && (
                  <p role="alert" className="text-sm text-red-300">
                    {passwordError}
                  </p>
                )}

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={
                      changingPassword ||
                      !currentPassword ||
                      newPassword.length < 8 ||
                      !confirmPassword
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-violet-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {changingPassword ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Check size={16} />
                    )}
                    {changingPassword ? "Updating..." : "Update password"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
