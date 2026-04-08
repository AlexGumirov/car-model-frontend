import { http } from "./http";
import type { CarModel, CarModelRequest } from "../types/car-model";

const BASE_PATH = "/api/car-models";

export const carModelsApi = {
  findAll: async (): Promise<CarModel[]> => {
    const response = await http.get<CarModel[]>(BASE_PATH);
    return response.data;
  },

  findById: async (id: number): Promise<CarModel> => {
    const response = await http.get<CarModel>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (request: CarModelRequest): Promise<CarModel> => {
    const response = await http.post<CarModel>(BASE_PATH, request);
    return response.data;
  },

  update: async (id: number, request: CarModelRequest): Promise<CarModel> => {
    const response = await http.put<CarModel>(`${BASE_PATH}/${id}`, request);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`${BASE_PATH}/${id}`);
  },
};
