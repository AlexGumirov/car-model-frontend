export interface CarRankingFeatures {
  doorCount?: number | null;
  enginePowerHp?: number | null;
  engineType?: string | null;
  offroadLevel?: string | null;
  bodyType?: string | null;
}

export interface CarRankingRequest {
  features: CarRankingFeatures;
  candidateCarModelCodes: string[];
}

export interface RankedCarModel {
  carModelCode: string;
  score: number;
}

export interface CarRankingResponse {
  selectedCarModelCode: string;
  confidence: number;
  ranking: RankedCarModel[];
}
