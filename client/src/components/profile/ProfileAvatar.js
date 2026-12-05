"use client";

import { useState } from "react";
import Image from "next/image";
import { getProfilePhotoUrl } from "@/services/profileService";

export default function ProfileAvatar({
  user,
  size = 40,
  className = "",
}) {
  const photoUrl = getProfilePhotoUrl(user);
  const [failedPhotoUrl, setFailedPhotoUrl] = useState(null);
  const showPhoto = photoUrl && failedPhotoUrl !== photoUrl;
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-500/15 font-semibold text-violet-300 ${className}`}
      style={{ width: size, height: size }}
      aria-label={`${user?.name || "User"} profile photo`}
      role="img"
    >
      <span aria-hidden="true">{initial}</span>
      {showPhoto && (
        <Image
          src={photoUrl}
          alt=""
          width={size}
          height={size}
          unoptimized
          crossOrigin="use-credentials"
          onError={() => setFailedPhotoUrl(photoUrl)}
          className="absolute inset-0 h-full w-full rounded-full object-cover"
        />
      )}
    </div>
  );
}
