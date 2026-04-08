import { http } from "./http";
import type {
  CarPropertyPossibleValue,
  CarPropertyPossibleValueRequest,
} from "../types/car-property-possible-value";

const BASE_PATH = "/api/car-property-possible-values";

export const carPropertyPossibleValuesApi = {
  findAll: async (): Promise<CarPropertyPossibleValue[]> => {
    const response = await http.get<CarPropertyPossibleValue[]>(BASE_PATH);
    return response.data;
  },

  findById: async (id: number): Promise<CarPropertyPossibleValue> => {
    const response = await http.get<CarPropertyPossibleValue>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  findAllByPropertyId: async (propertyId: number): Promise<CarPropertyPossibleValue[]> => {
    const response = await http.get<CarPropertyPossibleValue[]>(
      `${BASE_PATH}/by-property/${propertyId}`
    );
    return response.data;
  },

  create: async (
    request: CarPropertyPossibleValueRequest
  ): Promise<CarPropertyPossibleValue> => {
    const response = await http.post<CarPropertyPossibleValue>(BASE_PATH, request);
    return response.data;
  },

  update: async (
    id: number,
    request: CarPropertyPossibleValueRequest
  ): Promise<CarPropertyPossibleValue> => {
    const response = await http.put<CarPropertyPossibleValue>(`${BASE_PATH}/${id}`, request);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`${BASE_PATH}/${id}`);
  },
};