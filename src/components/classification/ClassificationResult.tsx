import type { ReactNode } from "react";
import type { CarModelClassificationResponse } from "../../types/classification";
import EmptyState from "../common/EmptyState";

interface ClassificationResultProps {
  result: CarModelClassificationResponse;
  matchedActions?: ReactNode;
}

export default function ClassificationResult({
  result,
  matchedActions,
}: ClassificationResultProps) {
  const hasMatches = result.matchedCarModels.length > 0;
  const hasRejected = result.rejectedCarModels.length > 0;

  return (
    <div className="result-stack">
      <div className="card">
        <h3>Подходящие модели автомобилей</h3>

        {hasMatches ? (
          <>
            <div className="result-list result-list--scrollable">
              {result.matchedCarModels.map((item) => (
                <div key={item.id} className="result-card result-card--success">
                  <div className="result-card__title">{item.name}</div>
                </div>
              ))}
            </div>

            {matchedActions ? <div className="result-actions">{matchedActions}</div> : null}
          </>
        ) : (
          <EmptyState message="Подходящие модели автомобилей не найдены." />
        )}
      </div>

      <div className="card">
        <h3>Отклонённые модели автомобилей</h3>

        {hasRejected ? (
          <div className="result-list result-list--scrollable">
            {result.rejectedCarModels.map((item) => (
              <div key={item.carModel.id} className="result-card result-card--rejected">
                <div className="result-card__title">{item.carModel.name}</div>

                <div className="reasons">
                  <div className="reason-card">
                    <div className="reason-card__title">{item.rejectionReason.propertyName}</div>
                    <div className="reason-card__row">
                      <strong>Фактическое значение:</strong> {item.rejectionReason.actualValue}
                    </div>
                    <div className="reason-card__row">
                      <strong>Ожидаемое значение:</strong> {item.rejectionReason.expectedValue}
                    </div>
                    <div className="reason-card__row">
                      <strong>Причина:</strong> {item.rejectionReason.reason}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState message="Отклонённые модели автомобилей отсутствуют." />
        )}
      </div>
    </div>
  );
}
