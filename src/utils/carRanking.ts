import type { CarModel } from "../types/car-model";
import type { CarProperty } from "../types/car-property";
import type { CarModelClassificationRequest } from "../types/classification";
import type { CarRankingFeatures, CarRankingRequest } from "../types/car-ranking";

type CarRankingFeatureKey = keyof CarRankingFeatures;

const rankingFeatureAliases: Record<CarRankingFeatureKey, string[]> = {
  doorCount: ["doorcount", "doors", "количестводверей", "двери"],
  enginePowerHp: [
    "enginepowerhp",
    "powerhp",
    "horsepower",
    "мощностьдвигателя",
    "мощностьдвигателялс",
    "лошадиныесилы",
    "мощность",
  ],
  engineType: ["enginetype", "fueltype", "типдвигателя", "двигатель"],
  offroadLevel: ["offroadlevel", "offroad", "groundability", "проходимость", "уровеньпроходимости"],
  bodyType: ["bodytype", "кузов", "типкузова"],
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-zа-яё0-9]+/g, "");
}

function resolveFeatureKey(propertyCode: string, propertyName?: string): CarRankingFeatureKey | null {
  const normalizedCode = normalize(propertyCode);
  const normalizedName = propertyName ? normalize(propertyName) : "";

  for (const [featureKey, aliases] of Object.entries(rankingFeatureAliases) as Array<
    [CarRankingFeatureKey, string[]]
  >) {
    if (aliases.includes(normalizedCode) || (normalizedName && aliases.includes(normalizedName))) {
      return featureKey;
    }
  }

  return null;
}

function assignNumericFeature(features: CarRankingFeatures, featureKey: CarRankingFeatureKey, value: number) {
  switch (featureKey) {
    case "doorCount":
      features.doorCount = Math.round(value);
      return;
    case "enginePowerHp":
      features.enginePowerHp = value;
      return;
    default:
      return;
  }
}

function assignCategoricalFeature(features: CarRankingFeatures, featureKey: CarRankingFeatureKey, value: string) {
  switch (featureKey) {
    case "engineType":
      features.engineType = value;
      return;
    case "offroadLevel":
      features.offroadLevel = value;
      return;
    case "bodyType":
      features.bodyType = value;
      return;
    default:
      return;
  }
}

export function buildCarRankingRequest(
  classificationRequest: CarModelClassificationRequest,
  matchedCarModels: CarModel[],
  propertiesMetadata: CarProperty[] = []
): CarRankingRequest | null {
  const features: CarRankingFeatures = {};

  for (const property of classificationRequest.properties) {
    const metadata = propertiesMetadata.find((item) => item.code === property.propertyCode);
    const featureKey = resolveFeatureKey(property.propertyCode, metadata?.name);

    if (!featureKey) {
      continue;
    }

    if (property.numericValue != null) {
      assignNumericFeature(features, featureKey, property.numericValue);
      continue;
    }

    if (property.categoricalValueCode != null) {
      assignCategoricalFeature(features, featureKey, property.categoricalValueCode);
    }
  }

  if (Object.keys(features).length === 0) {
    return null;
  }

  return {
    features,
    candidateCarModelCodes: matchedCarModels.map((item) => item.code),
  };
}
