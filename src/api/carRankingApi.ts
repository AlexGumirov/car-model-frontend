import axios from "axios";
import type { CarRankingRequest, CarRankingResponse } from "../types/car-ranking";
import { carRankingApiBaseUrl } from "../config/runtimeConfig";

const carRankingHttp = axios.create({
  baseURL: carRankingApiBaseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export const carRankingApi = {
  rank: async (request: CarRankingRequest): Promise<CarRankingResponse> => {
    const response = await carRankingHttp.post<CarRankingResponse>("/rank", request);
    return response.data;
  },
};
