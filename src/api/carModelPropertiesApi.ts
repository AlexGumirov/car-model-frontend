import { http } from "./http";
import type {
  CarModelProperty,
  CarModelPropertyRequest,
} from "../types/car-model-property";

const BASE_PATH = "/api/car-model-properties";

export const carModelPropertiesApi = {
  findAll: async (): Promise<CarModelProperty[]> => {
    const response = await http.get<CarModelProperty[]>(BASE_PATH);
    return response.data;
  },

  findById: async (id: number): Promise<CarModelProperty> => {
    const response = await http.get<CarModelProperty>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  findAllByCarModelId: async (carModelId: number): Promise<CarModelProperty[]> => {
    const response = await http.get<CarModelProperty[]>(`${BASE_PATH}/by-car-model/${carModelId}`);
    return response.data;
  },

  findAllByPropertyId: async (propertyId: number): Promise<CarModelProperty[]> => {
    const response = await http.get<CarModelProperty[]>(`${BASE_PATH}/by-property/${propertyId}`);
    return response.data;
  },

  create: async (request: CarModelPropertyRequest): Promise<CarModelProperty> => {
    const response = await http.post<CarModelProperty>(BASE_PATH, request);
    return response.data;
  },

  update: async (id: number, request: CarModelPropertyRequest): Promise<CarModelProperty> => {
    const response = await http.put<CarModelProperty>(`${BASE_PATH}/${id}`, request);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`${BASE_PATH}/${id}`);
  },
};
