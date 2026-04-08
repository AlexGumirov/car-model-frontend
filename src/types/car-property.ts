export type CarPropertyValueType = "NUMERIC" | "CATEGORICAL";

export interface CarProperty {
  id: number;
  code: string;
  name: string;
  valueType: CarPropertyValueType;
}

export interface CarPropertyRequest {
  name: string;
  valueType: CarPropertyValueType;
}