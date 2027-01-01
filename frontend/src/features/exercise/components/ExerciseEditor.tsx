"use client";

import { Dumbbell, ImagePlay } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState, type FormEvent } from "react";

import { RequiredMark } from "@/components/RequiredMark";
import { FileDropzone } from "@/components/FileDropzone";
import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { SearchSelect } from "@/components/SearchSelect";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { exerciseService } from "@/features/exercise/services/exerciseService";
import { EMPTY_EXERCISE_FORM, type Exercise, type ExerciseFormValues, type ExerciseMediaKind, type Option } from "@/features/exercise/types/exerciseTypes";
import { exerciseToForm } from "@/features/exercise/utils/exerciseDisplay";
import { toExercisePayload, validateExercise, type ExerciseFormErrors } from "@/features/exercise/validators/exerciseValidators";
import { activeOptions } from "@/lib/activeOptions";
import { ApiError } from "@/lib/api/errors";
import { MEDIA_TYPES, validateMedia } from "@/lib/media";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface ExerciseEditorProps {
  exercise: Exercise | null;
  muscleGroups: Option[];
  equipmentTypes: Option[];
}

interface OptionSelectProps {
  id: string;
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function OptionSelect({ id, label, options, value, onChange, error, disabled }: OptionSelectProps) {
  const [initialValue] = useState(value);
  const available = useMemo(() => activeOptions(options, value, initialValue), [options, value, initialValue]);
  const search = useCallback(
    async (query: string) =>
      available.filter((option) => normalize(option.name).includes(normalize(query))).map((option) => ({ value: String(option.id), label: option.name })),
    [available],
  );

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label} <RequiredMark /></FieldLabel>
      <SearchSelect
        id={id}
        value={value}
        selectedLabel={available.find((option) => String(option.id) === value)?.name ?? ""}
        placeholder={available.length === 0 ? "Nenhum cadastrado" : "Selecione"}
        disabled={disabled || available.length === 0}
        invalid={Boolean(error)}
        search={search}
        onChange={(option) => onChange(option?.value ?? "")}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export function ExerciseEditor({ exercise, muscleGroups, equipmentTypes }: ExerciseEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExerciseFormValues>(exercise ? exerciseToForm(exercise) : EMPTY_EXERCISE_FORM);
  const [errors, setErrors] = useState<ExerciseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const [files, setFiles] = useState<Record<ExerciseMediaKind, File | null>>({ image: null, gif: null });
  const [mediaErrors, setMediaErrors] = useState<Partial<Record<ExerciseMediaKind, string>>>({});
  const [savedId, setSavedId] = useState(exercise?.id ?? null);
  const isEdit = exercise !== null;

  function set<Key extends keyof ExerciseFormValues>(key: Key, value: ExerciseFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function setFile(kind: ExerciseMediaKind, file: File | null): void {
    setFiles((current) => ({ ...current, [kind]: file }));
    setMediaErrors((current) => ({ ...current, [kind]: validateMedia(kind, file) }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateExercise(values);
    setErrors(found);
    const foundMedia = { image: validateMedia("image", files.image), gif: validateMedia("gif", files.gif) };
    setMediaErrors(foundMedia);
    if (Object.keys(found).length > 0 || foundMedia.image || foundMedia.gif) return;

    setIsSaving(true);
    try {
      const payload = toExercisePayload(values);
      const saved = savedId === null ? await exerciseService.store(payload) : await exerciseService.update(savedId, payload);
      setSavedId(saved.id);
      if (files.image) await exerciseService.upload(saved.id, "image", files.image);
      if (files.gif) await exerciseService.upload(saved.id, "gif", files.gif);

      toast.success(isEdit ? "Exercício atualizado." : "Exercício criado.");
      router.push("/app/exercicios");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name"), muscleGroupId: caught.firstError("muscleGroupId"), equipmentTypeId: caught.firstError("equipmentTypeId") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o exercício. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar exercício" : "Novo exercício"}
      description="Exercícios que podem entrar nas fichas de treino."
      backHref="/app/exercicios"
      backLabel="Exercícios"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do exercício" icon={Dumbbell}>
        <TextField id="exercise-name" label="Nome" required placeholder="Ex.: Supino reto" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <div className="grid gap-4 sm:grid-cols-2">
          <OptionSelect id="exercise-muscle" label="Grupo muscular" options={muscleGroups} value={values.muscleGroupId} onChange={(value) => set("muscleGroupId", value)} error={errors.muscleGroupId} disabled={isSaving} />
          <OptionSelect id="exercise-equipment" label="Equipamento" options={equipmentTypes} value={values.equipmentTypeId} onChange={(value) => set("equipmentTypeId", value)} error={errors.equipmentTypeId} disabled={isSaving} />
        </div>
        <TextAreaField id="exercise-description" label="Descrição" placeholder="Como executar, dicas de postura..." value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="exercise-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="exercise-active">Ativo</FieldLabel>
        </div>
      </FormBox>

      <FormBox title="Imagem, GIF e vídeo" icon={ImagePlay}>
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <FileDropzone id="exercise-image" label="Imagem" hint="JPG, PNG ou WEBP até 10 MB" accept={MEDIA_TYPES.image} file={files.image} currentUrl={exercise?.imagePath} onChange={(file) => setFile("image", file)} error={mediaErrors.image} disabled={isSaving} />
          <FileDropzone id="exercise-gif" label="GIF" hint="GIF até 10 MB" accept={MEDIA_TYPES.gif} file={files.gif} currentUrl={exercise?.gifPath} onChange={(file) => setFile("gif", file)} error={mediaErrors.gif} disabled={isSaving} />
        </div>
        <TextField id="exercise-video" label="Vídeo" placeholder="https://..." value={values.videoPath} onChange={(value) => set("videoPath", value)} error={errors.videoPath} disabled={isSaving} />
      </FormBox>
    </RecordFormPage>
  );
}
