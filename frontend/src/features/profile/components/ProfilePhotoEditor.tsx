"use client";

import { Camera } from "lucide-react";
import { useState } from "react";

import { PhotoDialog } from "@/components/PhotoDialog";
import { PhotoZoom } from "@/components/PhotoZoom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { initials } from "@/features/panel/utils/format";
import { profileService } from "@/features/profile/services/profileService";
import type { Profile } from "@/features/profile/types/profileTypes";

export function ProfilePhotoEditor({ profile }: { profile: Profile }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <PhotoZoom name={profile.name} imagePath={profile.imagePath}>
        <Avatar className="size-20">
          {profile.imagePath && <AvatarImage src={profile.imagePath} alt="Sua foto" />}
          <AvatarFallback className="bg-brand-soft text-2xl font-semibold text-brand-deep">{initials(profile.name)}</AvatarFallback>
        </Avatar>
      </PhotoZoom>
      <Button type="button" variant="outline" size="sm" onClick={() => setIsOpen(true)}>
        <Camera /> {profile.imagePath ? "Trocar foto" : "Colocar foto"}
      </Button>
      {isOpen && <PhotoDialog title="Sua foto" name={profile.name} imagePath={profile.imagePath} onUpload={profileService.uploadPhoto} onRemove={profileService.removePhoto} onClose={() => setIsOpen(false)} />}
    </div>
  );
}
