import { http } from "./http";
import type { KnowledgeCompletenessResponse } from "../types/knowledge-completeness";

const BASE_PATH = "/api/knowledge";

export const knowledgeCompletenessApi = {
  checkCompleteness: async (): Promise<KnowledgeCompletenessResponse> => {
    const response = await http.get<KnowledgeCompletenessResponse>(
      `${BASE_PATH}/completeness-check`
    );
    return response.data;
  },
};