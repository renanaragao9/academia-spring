export interface MeasurementType {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface MeasurementTypeFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_MEASUREMENT_TYPE_FORM: MeasurementTypeFormValues = { name: "", description: "", isActive: true };

export interface MeasurementTypePayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
