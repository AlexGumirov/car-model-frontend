import type { CarModel } from "./car-model";
import type { CarProperty } from "./car-property";

export interface KnowledgeCompletenessIssue {
  carModel: CarModel;
  property: CarProperty;
  issueCode: string;
  message: string;
}

export interface KnowledgeCompletenessResponse {
  complete: boolean;
  issuesCount: number;
  issues: KnowledgeCompletenessIssue[];
}