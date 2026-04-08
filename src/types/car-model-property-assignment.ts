import type { CarModelProperty } from "./car-model-property";
import type { CarPropertyPossibleValue } from "./car-property-possible-value";

export interface CarModelPropertyAssignment {
  id: number;
  carModelProperty: CarModelProperty;
  numericMin?: number | null;
  numericMax?: number | null;
  categoricalValue?: CarPropertyPossibleValue | null;
}

export interface CarModelPropertyAssignmentRequest {
  carModelPropertyId: number;
  numericMin?: number | null;
  numericMax?: number | null;
  categoricalValueId?: number | null;
}