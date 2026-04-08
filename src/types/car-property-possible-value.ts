import type { CarProperty } from "./car-property";

export interface CarPropertyPossibleValue {
  id: number;
  property: CarProperty;
  numericMin?: number | null;
  numericMax?: number | null;
  categoricalCode?: string | null;
  categoricalName?: string | null;
}

export interface CarPropertyPossibleValueRequest {
  propertyId: number;
  numericMin?: number | null;
  numericMax?: number | null;
  categoricalName?: string | null;
}