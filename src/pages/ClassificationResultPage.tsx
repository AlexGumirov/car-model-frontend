import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import PageTitle from "../components/common/PageTitle";
import ClassificationResult from "../components/classification/ClassificationResult";
import Toast from "../components/common/Toast";
import { carRankingApi } from "../api/carRankingApi";
import type {
  CarModelClassificationRequest,
  CarModelClassificationResponse,
} from "../types/classification";
import type { CarProperty } from "../types/car-property";
import type { CarRankingResponse } from "../types/car-ranking";
import { buildCarRankingRequest } from "../utils/carRanking";
import { getApiErrorMessage } from "../utils/apiError";

interface LocationState {
  result?: CarModelClassificationResponse;
  request?: CarModelClassificationRequest;
  propertiesMetadata?: CarProperty[];
}

export default function ClassificationResultPage() {
  const location = useLocation();
  const state = location.state as LocationState | null;
  const result = state?.result ?? null;
  const request = state?.request ?? null;
  const propertiesMetadata = state?.propertiesMetadata ?? [];

  const [rankingResult, setRankingResult] = useState<CarRankingResponse | null>(null);
  const [rankingError, setRankingError] = useState("");
  const [isRankingLoading, setIsRankingLoading] = useState(false);

  const canRank = Boolean(result) && Boolean(request) && result!.matchedCarModels.length > 1;

  const selectedModelName =
    result?.matchedCarModels.find((item) => item.code === rankingResult?.selectedCarModelCode)?.name ??
    rankingResult?.selectedCarModelCode;

  const handleFindBestModel = async () => {
    if (!result || !request) {
      return;
    }

    const rankingRequest = buildCarRankingRequest(request, result.matchedCarModels, propertiesMetadata);

    if (!rankingRequest) {
      setRankingError(
        "Недостаточно сопоставленных признаков для ранжирования. Проверь названия и коды характеристик."
      );
      return;
    }

    try {
      setIsRankingLoading(true);
      setRankingError("");

      const response = await carRankingApi.rank(rankingRequest);
      setRankingResult(response);
    } catch (error: unknown) {
      setRankingError(getApiErrorMessage(error, "Не удалось определить наиболее подходящую модель."));
    } finally {
      setIsRankingLoading(false);
    }
  };

  return (
    <div>
      <PageTitle
        title="Результат классификации"
        subtitle="Результаты подбора модели автомобиля по введённым характеристикам"
      />

      {result ? (
        <ClassificationResult
          result={result}
          matchedActions={
            canRank ? (
              <button
                type="button"
                className="button"
                onClick={handleFindBestModel}
                disabled={isRankingLoading}
              >
                {isRankingLoading ? "Поиск..." : "Найти более подходящий вариант"}
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="card">
          <p>Результат классификации отсутствует.</p>
          <Link to="/specialist/classification" className="button-link">
            Перейти к классификации
          </Link>
        </div>
      )}

      {result ? (
        <div className="card">
          <Link to="/specialist/classification" className="button-link">
            Выполнить новую классификацию
          </Link>
        </div>
      ) : null}

      <Toast
        message={rankingError}
        isVisible={Boolean(rankingError)}
        onClose={() => setRankingError("")}
      />

      {rankingResult ? (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ranking-modal-title"
          onClick={() => setRankingResult(null)}
        >
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-card__header">
              <h3 id="ranking-modal-title">Наиболее подходящая модель</h3>
              <button
                type="button"
                className="modal-card__close"
                onClick={() => setRankingResult(null)}
                aria-label="Закрыть"
              >
                ×
              </button>
            </div>

            <div className="modal-card__content">
              <div className="modal-card__model-name">{selectedModelName}</div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
