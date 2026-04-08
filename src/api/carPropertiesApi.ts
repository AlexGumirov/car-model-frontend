import { http } from "./http";
import type { CarProperty, CarPropertyRequest } from "../types/car-property";

const BASE_PATH = "/api/car-properties";

export const carPropertiesApi = {
  findAll: async (): Promise<CarProperty[]> => {
    const response = await http.get<CarProperty[]>(BASE_PATH);
    return response.data;
  },

  findById: async (id: number): Promise<CarProperty> => {
    const response = await http.get<CarProperty>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (request: CarPropertyRequest): Promise<CarProperty> => {
    const response = await http.post<CarProperty>(BASE_PATH, request);
    return response.data;
  },

  update: async (id: number, request: CarPropertyRequest): Promise<CarProperty> => {
    const response = await http.put<CarProperty>(`${BASE_PATH}/${id}`, request);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`${BASE_PATH}/${id}`);
  },
};