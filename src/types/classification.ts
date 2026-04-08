import type { CarModel } from "./car-model";

export interface CarModelClassificationPropertyValue {
  propertyCode: string;
  numericValue?: number | null;
  categoricalValueCode?: string | null;
}

export interface CarModelClassificationRequest {
  properties: CarModelClassificationPropertyValue[];
}

export interface CarModelClassificationRejectionReason {
  propertyName: string;
  actualValue: string;
  expectedValue: string;
  reason: string;
}

export interface CarModelClassificationRejectedCarModel {
  carModel: CarModel;
  rejectionReason: CarModelClassificationRejectionReason;
}

export interface CarModelClassificationResponse {
  matchedCarModels: CarModel[];
  rejectedCarModels: CarModelClassificationRejectedCarModel[];
}