import { useEffect, useMemo, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { carModelsApi } from "../api/carModelsApi";
import { carModelPropertiesApi } from "../api/carModelPropertiesApi";
import { carModelPropertyAssignmentsApi } from "../api/carModelPropertyAssignmentsApi";
import { carPropertyPossibleValuesApi } from "../api/carPropertyPossibleValuesApi";
import type { CarModel } from "../types/car-model";
import type { CarModelProperty } from "../types/car-model-property";
import type {
  CarModelPropertyAssignment,
  CarModelPropertyAssignmentRequest,
} from "../types/car-model-property-assignment";
import type { CarPropertyPossibleValue } from "../types/car-property-possible-value";
import { getApiErrorMessage } from "../utils/apiError";

interface NumericFormState {
  numericValue: string;
}

const INITIAL_NUMERIC_FORM: NumericFormState = {
  numericValue: "",
};

function getValueTypeLabel(valueType: "NUMERIC" | "CATEGORICAL"): string {
  return valueType === "NUMERIC" ? "Вещественное" : "Категориальное";
}

function formatAssignmentValue(item: CarModelPropertyAssignment): string {
  if (item.categoricalValue?.categoricalName) {
    return item.categoricalValue.categoricalName;
  }

  if (item.categoricalValue?.categoricalCode) {
    return item.categoricalValue.categoricalCode;
  }

  if (item.numericMin != null && item.numericMax != null && item.numericMin === item.numericMax) {
    return String(item.numericMin);
  }

  const from = item.numericMin != null ? item.numericMin : "−∞";
  const to = item.numericMax != null ? item.numericMax : "+∞";
  return `${from} — ${to}`;
}

export default function CarModelPropertyAssignmentsPage() {
  const [carModels, setCarModels] = useState<CarModel[]>([]);
  const [selectedCarModelId, setSelectedCarModelId] = useState<number | null>(null);

  const [classProperties, setClassProperties] = useState<CarModelProperty[]>([]);
  const [selectedCarModelPropertyId, setSelectedCarModelPropertyId] = useState<number | null>(
    null
  );

  const [assignments, setAssignments] = useState<CarModelPropertyAssignment[]>([]);
  const [possibleValues, setPossibleValues] = useState<CarPropertyPossibleValue[]>([]);

  const [numericForm, setNumericForm] = useState<NumericFormState>(INITIAL_NUMERIC_FORM);
  const [selectedCategoricalValueId, setSelectedCategoricalValueId] = useState("");

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isPropertiesLoading, setIsPropertiesLoading] = useState(false);
  const [isAssignmentsLoading, setIsAssignmentsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedCarModel = useMemo(() => {
    if (!selectedCarModelId) {
      return null;
    }

    return carModels.find((item) => item.id === selectedCarModelId) ?? null;
  }, [carModels, selectedCarModelId]);

  const selectedCarModelProperty = useMemo(() => {
    if (!selectedCarModelPropertyId) {
      return null;
    }

    return (
      classProperties.find((item) => item.id === selectedCarModelPropertyId) ?? null
    );
  }, [classProperties, selectedCarModelPropertyId]);

  const selectedProperty = selectedCarModelProperty?.property ?? null;

  const loadClassProperties = async (carModelId: number) => {
    try {
      setIsPropertiesLoading(true);
      setErrorMessage("");

      const response = await carModelPropertiesApi.findAllByCarModelId(carModelId);
      setClassProperties(response);

      if (response.length > 0) {
        setSelectedCarModelPropertyId(response[0].id);
      } else {
        setSelectedCarModelPropertyId(null);
      }
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить свойства выбранной модели автомобиля."));
      setClassProperties([]);
      setSelectedCarModelPropertyId(null);
    } finally {
      setIsPropertiesLoading(false);
    }
  };

  const loadAssignmentsAndPossibleValues = async (carModelProperty: CarModelProperty) => {
    try {
      setIsAssignmentsLoading(true);
      setErrorMessage("");

      const [assignmentsResponse, possibleValuesResponse] = await Promise.all([
        carModelPropertyAssignmentsApi.findAllByPropertyId(carModelProperty.property.id),
        carPropertyPossibleValuesApi.findAllByPropertyId(carModelProperty.property.id),
      ]);

      const filteredAssignments = assignmentsResponse.filter(
        (item) =>
          item.carModelProperty.carModel.id ===
          carModelProperty.carModel.id &&
          item.carModelProperty.property.id === carModelProperty.property.id
      );

      setAssignments(filteredAssignments);
      setPossibleValues(possibleValuesResponse);
      setNumericForm(INITIAL_NUMERIC_FORM);
      setSelectedCategoricalValueId("");
    } catch (error: unknown) {
      setErrorMessage(
        getApiErrorMessage(error, "Не удалось загрузить назначенные и возможные значения.")
      );
      setAssignments([]);
      setPossibleValues([]);
    } finally {
      setIsAssignmentsLoading(false);
    }
  };

  useEffect(() => {
    const loadCarModels = async () => {
      try {
        setIsInitialLoading(true);
        setErrorMessage("");

        const response = await carModelsApi.findAll();
        setCarModels(response);
        setSelectedCarModelId((currentSelectedCarModelId) =>
          currentSelectedCarModelId ?? response[0]?.id ?? null
        );
      } catch (error: unknown) {
        setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить модели автомобилей."));
      } finally {
        setIsInitialLoading(false);
      }
    };

    void loadCarModels();
  }, []);

  useEffect(() => {
    if (selectedCarModelId) {
      void loadClassProperties(selectedCarModelId);
    } else {
      setClassProperties([]);
      setSelectedCarModelPropertyId(null);
    }
  }, [selectedCarModelId]);

  useEffect(() => {
    if (selectedCarModelProperty) {
      void loadAssignmentsAndPossibleValues(selectedCarModelProperty);
    } else {
      setAssignments([]);
      setPossibleValues([]);
      setNumericForm(INITIAL_NUMERIC_FORM);
      setSelectedCategoricalValueId("");
    }
  }, [selectedCarModelProperty]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedCarModelProperty || !selectedProperty) {
      setErrorMessage("Сначала выбери модель автомобиля и свойство.");
      return;
    }

    const payload: CarModelPropertyAssignmentRequest = {
      carModelPropertyId: selectedCarModelProperty.id,
    };

    if (selectedProperty.valueType === "NUMERIC") {
      const rawValue = numericForm.numericValue.trim();
      if (!rawValue) {
        setErrorMessage("Для вещественного свойства укажи значение.");
        return;
      }

      const numericValue = Number(rawValue);
      if (Number.isNaN(numericValue)) {
        setErrorMessage("Значение должно быть числом.");
        return;
      }

      payload.numericMin = numericValue;
      payload.numericMax = numericValue;
    } else {
      const categoricalValueId = Number(selectedCategoricalValueId);

      if (!categoricalValueId) {
        setErrorMessage("Для категориального свойства выбери значение.");
        return;
      }

      payload.categoricalValueId = categoricalValueId;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await carModelPropertyAssignmentsApi.create(payload);
      setSuccessMessage("Значение успешно назначено.");
      await loadAssignmentsAndPossibleValues(selectedCarModelProperty);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось назначить значение."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (assignmentId: number) => {
    if (!selectedCarModelProperty) {
      return;
    }

    try {
      setDeletingId(assignmentId);
      setErrorMessage("");

      await carModelPropertyAssignmentsApi.delete(assignmentId);
      setSuccessMessage("Назначенное значение удалено.");
      await loadAssignmentsAndPossibleValues(selectedCarModelProperty);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось удалить назначенное значение."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageTitle
        title="Назначения значений"
        subtitle="Выбери модель автомобиля, затем свойство и управляй назначенными значениями"
      />

      <div className="expert-stack">
        <div className="card">
          <h3>Модели автомобилей</h3>

          {isInitialLoading ? <Loading text="Загрузка моделей автомобилей..." /> : null}

          {!isInitialLoading && carModels.length === 0 ? (
            <EmptyState message="Модели автомобилей отсутствуют." />
          ) : null}

          {!isInitialLoading && carModels.length > 0 ? (
            <div className="property-tabs">
              {carModels.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    selectedCarModelId === item.id
                      ? "property-tab property-tab--active"
                      : "property-tab"
                  }
                  onClick={() => setSelectedCarModelId(item.id)}
                >
                  <div className="property-tab__name">{item.name}</div>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!isInitialLoading && carModels.length > 0 ? (
          <div className="assignment-layout">
            <div className="card assignment-layout__properties">
              <div className="expert-list-header">
                <div>
                  <h3>Свойства</h3>
                  {selectedCarModel ? (
                    <div className="expert-subtitle">{selectedCarModel.name}</div>
                  ) : null}
                </div>
              </div>

              {isPropertiesLoading ? <Loading text="Загрузка свойств модели автомобиля..." /> : null}

              {!isPropertiesLoading && classProperties.length === 0 ? (
                <EmptyState message="У выбранной модели автомобиля нет связанных свойств." />
              ) : null}

              {!isPropertiesLoading && classProperties.length > 0 ? (
                <div className="relation-class-list">
                  {classProperties.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={
                        selectedCarModelPropertyId === item.id
                          ? "relation-class-card relation-class-card--active"
                          : "relation-class-card"
                      }
                      onClick={() => setSelectedCarModelPropertyId(item.id)}
                    >
                      <div className="relation-class-card__name">{item.property.name}</div>
                      <div className="property-tab__meta">
                        {getValueTypeLabel(item.property.valueType)}
                      </div>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="card assignment-layout__values">
              <div className="expert-list-header">
                <div>
                  <h3>Значения</h3>
                  {selectedProperty ? (
                    <div className="expert-subtitle">
                      {selectedProperty.name} · {getValueTypeLabel(selectedProperty.valueType)}
                    </div>
                  ) : null}
                </div>

                {selectedCarModelProperty ? (
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={() => void loadAssignmentsAndPossibleValues(selectedCarModelProperty)}
                    disabled={isAssignmentsLoading}
                  >
                    Обновить
                  </button>
                ) : null}
              </div>

              {isAssignmentsLoading ? <Loading text="Загрузка значений..." /> : null}

              {!isAssignmentsLoading && !selectedCarModelProperty ? (
                <EmptyState message="Выбери свойство, чтобы увидеть значения." />
              ) : null}

              {!isAssignmentsLoading && selectedCarModelProperty ? (
                <>
                  {assignments.length === 0 ? (
                    <EmptyState message="Для выбранного свойства ещё нет назначенных значений." />
                  ) : (
                    <div className="table-scroll-area">
                      <div className="table-wrapper">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>№</th>
                              <th>Значение</th>
                              <th>Действия</th>
                            </tr>
                          </thead>
                          <tbody>
                            {assignments.map((item, index) => (
                              <tr key={item.id}>
                                <td>{index + 1}</td>
                                <td>{formatAssignmentValue(item)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="button button--danger button--small"
                                    onClick={() => void handleDelete(item.id)}
                                    disabled={deletingId === item.id}
                                  >
                                    {deletingId === item.id ? "Удаление..." : "Удалить"}
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {assignments.length === 0 ? (
                    <div className="assignment-form-card">
                      <h4>Добавить значение</h4>

                      <form className="expert-form" onSubmit={handleCreate}>
                        {selectedProperty?.valueType === "NUMERIC" ? (
                          <label className="field">
                            <span>Значение</span>
                            <input
                              type="number"
                              step="any"
                              placeholder="Например: 180"
                              value={numericForm.numericValue}
                              onChange={(e) =>
                                setNumericForm((prev) => ({
                                  ...prev,
                                  numericValue: e.target.value,
                                }))
                              }
                              disabled={isSaving}
                            />
                          </label>
                        ) : (
                          <label className="field">
                            <span>Категориальное значение</span>
                            <select
                              value={selectedCategoricalValueId}
                              onChange={(e) => setSelectedCategoricalValueId(e.target.value)}
                              disabled={isSaving}
                            >
                              <option value="">Выбери значение</option>
                              {possibleValues
                                .filter((item) => item.categoricalName || item.categoricalCode)
                                .map((item) => (
                                  <option key={item.id} value={item.id}>
                                    {item.categoricalName || item.categoricalCode}
                                  </option>
                                ))}
                            </select>
                          </label>
                        )}

                        <div className="form-actions">
                          <button type="submit" className="button" disabled={isSaving}>
                            {isSaving ? "Сохранение..." : "Добавить"}
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : null}
                </>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <Toast
        message={errorMessage}
        isVisible={Boolean(errorMessage)}
        onClose={() => setErrorMessage("")}
      />

      <Toast
        message={successMessage}
        isVisible={Boolean(successMessage)}
        onClose={() => setSuccessMessage("")}
        variant="success"
      />
    </div>
  );
}
