import { http } from "./http";
import type {
  CarModelClassificationRequest,
  CarModelClassificationResponse,
} from "../types/classification";

const BASE_PATH = "/api/car-model-classification";

export const carModelClassificationApi = {
  classify: async (
    request: CarModelClassificationRequest
  ): Promise<CarModelClassificationResponse> => {
    const response = await http.post<CarModelClassificationResponse>(`${BASE_PATH}/classify`, request);
    return response.data;
  },
};
