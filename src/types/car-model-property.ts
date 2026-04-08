import type { CarModel } from "./car-model";
import type { CarProperty } from "./car-property";

export interface CarModelProperty {
  id: number;
  carModel: CarModel;
  property: CarProperty;
}

export interface CarModelPropertyRequest {
  carModelId: number;
  propertyId: number;
}