import { useEffect, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { knowledgeCompletenessApi } from "../api/knowledgeCompletenessApi";
import type { KnowledgeCompletenessResponse } from "../types/knowledge-completeness";
import { getApiErrorMessage } from "../utils/apiError";

export default function KnowledgeCompletenessPage() {
  const [result, setResult] = useState<KnowledgeCompletenessResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const loadResult = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const response = await knowledgeCompletenessApi.checkCompleteness();
      setResult(response);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось выполнить проверку полноты базы знаний."));
      setResult(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadResult();
  }, []);

  return (
    <div className="expert-page expert-page--knowledge">
      <PageTitle
        title="Проверка полноты знаний"
        subtitle="Контроль полноты базы знаний классификатора моделей автомобилей"
      />

      <div className="expert-stack">
        <div className="card card--compact">
          <div className="expert-list-header">
            <h3>Результат проверки</h3>

            <button
              type="button"
              className="button button--secondary"
              onClick={() => void loadResult()}
              disabled={isLoading}
            >
              Обновить
            </button>
          </div>

          {isLoading ? <Loading text="Проверка полноты базы знаний..." /> : null}

          {!isLoading && result ? (
            <div
              className={
                result.complete
                  ? "completeness-summary completeness-summary--ok"
                  : "completeness-summary completeness-summary--warning"
              }
            >
              <div className="completeness-summary__title">
                {result.complete ? "База знаний полна" : "Найдены проблемы полноты"}
              </div>
              <div className="completeness-summary__meta">
                Количество проблем: {result.issuesCount}
              </div>
            </div>
          ) : null}
        </div>

        {!isLoading && result ? (
          <div className="card card--compact card--fill">
            <h3>Список проблем</h3>

            {result.issues.length === 0 ? (
              <EmptyState message="Проблемы полноты не обнаружены." />
            ) : (
              <div className="table-scroll-area">
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>№</th>
                        <th>Модель автомобиля</th>
                        <th>Свойство</th>
                        <th>Описание проблемы</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.issues.map((issue, index) => (
                        <tr key={`${issue.carModel.id}-${issue.property.id}-${index}`}>
                          <td>{index + 1}</td>
                          <td>{issue.carModel.name}</td>
                          <td>{issue.property.name}</td>
                          <td>{issue.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <Toast
        message={errorMessage}
        isVisible={Boolean(errorMessage)}
        onClose={() => setErrorMessage("")}
      />
    </div>
  );
}
