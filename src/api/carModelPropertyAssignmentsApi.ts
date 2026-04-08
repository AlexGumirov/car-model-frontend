import { http } from "./http";
import type {
  CarModelPropertyAssignment,
  CarModelPropertyAssignmentRequest,
} from "../types/car-model-property-assignment";

const BASE_PATH = "/api/car-model-property-assignments";

export const carModelPropertyAssignmentsApi = {
  findAll: async (): Promise<CarModelPropertyAssignment[]> => {
    const response = await http.get<CarModelPropertyAssignment[]>(BASE_PATH);
    return response.data;
  },

  findById: async (id: number): Promise<CarModelPropertyAssignment> => {
    const response = await http.get<CarModelPropertyAssignment>(`${BASE_PATH}/${id}`);
    return response.data;
  },

  findAllByCarModelId: async (carModelId: number): Promise<CarModelPropertyAssignment[]> => {
    const response = await http.get<CarModelPropertyAssignment[]>(`${BASE_PATH}/by-car-model/${carModelId}`);
    return response.data;
  },

  findAllByPropertyId: async (propertyId: number): Promise<CarModelPropertyAssignment[]> => {
    const response = await http.get<CarModelPropertyAssignment[]>(`${BASE_PATH}/by-property/${propertyId}`);
    return response.data;
  },

  create: async (request: CarModelPropertyAssignmentRequest): Promise<CarModelPropertyAssignment> => {
    const response = await http.post<CarModelPropertyAssignment>(BASE_PATH, request);
    return response.data;
  },

  update: async (id: number, request: CarModelPropertyAssignmentRequest): Promise<CarModelPropertyAssignment> => {
    const response = await http.put<CarModelPropertyAssignment>(`${BASE_PATH}/${id}`, request);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await http.delete(`${BASE_PATH}/${id}`);
  },
};
