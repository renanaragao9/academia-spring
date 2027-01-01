"use client";

import { Loader2, Save, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextField } from "@/components/FormFields";
import { FormBox } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { profileService } from "@/features/profile/services/profileService";
import type { Profile } from "@/features/profile/types/profileTypes";
import { ApiError } from "@/lib/api/errors";
import { maskPhone } from "@/lib/masks";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

export function ProfileDataForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [nameError, setNameError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const isInvalid = name.trim().length < 2;
    setNameError(isInvalid ? "Informe seu nome." : undefined);
    if (isInvalid) return;

    setIsSaving(true);
    try {
      await profileService.update({ name: name.trim(), phone: phone.trim() || null });
      toast.success("Dados atualizados.");
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar seus dados. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormBox title="Meus dados" icon={UserRound} tour="profile-data">
        {formError && <FormErrorAlert message={formError} />}
        <TextField id="profile-name" label="Nome" required autoComplete="name" value={name} onChange={setName} error={nameError} disabled={isSaving} />
        <TextField id="profile-phone" label="Telefone" autoComplete="tel" placeholder="00 00000-0000" value={phone} onChange={(value) => setPhone(maskPhone(value))} disabled={isSaving} />
        <TextField id="profile-email" label="E-mail" type="email" value={profile.email} onChange={() => undefined} readOnly disabled hint="Usado para entrar. Para trocar, fale com o administrador." />
        <Button type="submit" disabled={isSaving} className="self-end">
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Salvar dados
        </Button>
      </FormBox>
    </form>
  );
}
