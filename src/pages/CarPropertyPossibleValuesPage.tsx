import { useEffect, useMemo, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { carPropertiesApi } from "../api/carPropertiesApi";
import { carPropertyPossibleValuesApi } from "../api/carPropertyPossibleValuesApi";
import type { CarProperty } from "../types/car-property";
import type {
  CarPropertyPossibleValue,
  CarPropertyPossibleValueRequest,
} from "../types/car-property-possible-value";
import { getApiErrorMessage } from "../utils/apiError";

interface PossibleValueFormState {
  numericMin: string;
  numericMax: string;
  categoricalName: string;
}

const INITIAL_FORM_STATE: PossibleValueFormState = {
  numericMin: "",
  numericMax: "",
  categoricalName: "",
};

function getValueTypeLabel(valueType: CarProperty["valueType"]): string {
  return valueType === "NUMERIC" ? "Вещественный" : "Категориальный";
}

function formatPossibleValue(item: CarPropertyPossibleValue): string {
  if (item.categoricalName) {
    return item.categoricalName;
  }

  const from = item.numericMin != null ? item.numericMin : "−∞";
  const to = item.numericMax != null ? item.numericMax : "+∞";
  return `${from} — ${to}`;
}

export default function CarPropertyPossibleValuesPage() {
  const [properties, setProperties] = useState<CarProperty[]>([]);
  const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
  const [items, setItems] = useState<CarPropertyPossibleValue[]>([]);
  const [form, setForm] = useState<PossibleValueFormState>(INITIAL_FORM_STATE);
  const [isPropertiesLoading, setIsPropertiesLoading] = useState(true);
  const [isValuesLoading, setIsValuesLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedProperty = useMemo(() => {
    if (!selectedPropertyId) {
      return null;
    }

    return properties.find((property) => property.id === selectedPropertyId) ?? null;
  }, [properties, selectedPropertyId]);

  const loadPossibleValues = async (propertyId: number) => {
    try {
      setIsValuesLoading(true);
      setErrorMessage("");

      const response = await carPropertyPossibleValuesApi.findAllByPropertyId(propertyId);
      setItems(response);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить возможные значения."));
      setItems([]);
    } finally {
      setIsValuesLoading(false);
    }
  };

  useEffect(() => {
    const loadProperties = async () => {
      try {
        setIsPropertiesLoading(true);
        setErrorMessage("");

        const response = await carPropertiesApi.findAll();
        setProperties(response);
        setSelectedPropertyId((currentSelectedPropertyId) => currentSelectedPropertyId ?? response[0]?.id ?? null);
      } catch (error: unknown) {
        setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить характеристики автомобилей."));
      } finally {
        setIsPropertiesLoading(false);
      }
    };

    void loadProperties();
  }, []);

  useEffect(() => {
    if (selectedPropertyId) {
      void loadPossibleValues(selectedPropertyId);
      setForm(INITIAL_FORM_STATE);
    } else {
      setItems([]);
    }
  }, [selectedPropertyId]);

  const handleFormChange = (field: keyof PossibleValueFormState, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const resetForm = () => {
    setForm(INITIAL_FORM_STATE);
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedProperty) {
      setErrorMessage("Сначала выбери характеристику автомобиля.");
      return;
    }

    const payload: CarPropertyPossibleValueRequest = {
      propertyId: selectedProperty.id,
    };

    if (selectedProperty.valueType === "NUMERIC") {
      const hasMin = form.numericMin.trim() !== "";
      const hasMax = form.numericMax.trim() !== "";

      if (!hasMin && !hasMax) {
        setErrorMessage("Для вещественного значения укажи хотя бы одну границу диапазона.");
        return;
      }

      if (hasMin) {
        payload.numericMin = Number(form.numericMin);
      }

      if (hasMax) {
        payload.numericMax = Number(form.numericMax);
      }

      if (
        payload.numericMin != null &&
        payload.numericMax != null &&
        payload.numericMin > payload.numericMax
      ) {
        setErrorMessage("Нижняя граница диапазона не может быть больше верхней.");
        return;
      }
    }

    if (selectedProperty.valueType === "CATEGORICAL") {
      const categoricalName = form.categoricalName.trim();

      if (!categoricalName) {
        setErrorMessage("Для категориального свойства укажи название значения.");
        return;
      }

      payload.categoricalName = categoricalName;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await carPropertyPossibleValuesApi.create(payload);
      setSuccessMessage("Возможное значение успешно добавлено.");
      resetForm();
      await loadPossibleValues(selectedProperty.id);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось добавить возможное значение."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!selectedProperty) {
      return;
    }

    try {
      setDeletingId(id);
      setErrorMessage("");

      await carPropertyPossibleValuesApi.delete(id);
      setSuccessMessage("Возможное значение удалено.");
      await loadPossibleValues(selectedProperty.id);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось удалить возможное значение."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="expert-page expert-page--possible-values">
      <PageTitle
        title="Возможные значения"
        subtitle="Выбери свойство и управляй его допустимыми значениями"
      />

      <div className="expert-stack">
        <div className="card card--compact">
          <h3>Свойства</h3>

          {isPropertiesLoading ? <Loading text="Загрузка характеристик автомобилей..." /> : null}

          {!isPropertiesLoading && properties.length === 0 ? (
            <EmptyState message="Характеристики автомобилей отсутствуют." />
          ) : null}

          {!isPropertiesLoading && properties.length > 0 ? (
            <div className="property-tabs">
              {properties.map((property) => (
                <button
                  key={property.id}
                  type="button"
                  className={
                    selectedPropertyId === property.id
                      ? "property-tab property-tab--active"
                      : "property-tab"
                  }
                  onClick={() => setSelectedPropertyId(property.id)}
                >
                  <div className="property-tab__name">{property.name}</div>
                  <div className="property-tab__meta">
                    {getValueTypeLabel(property.valueType)}
                  </div>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="expert-stack expert-stack--two-columns">
        <div className="card card--compact card--fill">
          <div className="expert-list-header">
            <div>
              <h3>Список возможных значений</h3>
              {selectedProperty ? (
                <div className="expert-subtitle">
                  {selectedProperty.name} · {getValueTypeLabel(selectedProperty.valueType)}
                </div>
              ) : null}
            </div>

            {selectedProperty ? (
              <button
                type="button"
                className="button button--secondary"
                onClick={() => void loadPossibleValues(selectedProperty.id)}
                disabled={isValuesLoading}
              >
                Обновить
              </button>
            ) : null}
          </div>

          {isValuesLoading ? <Loading text="Загрузка возможных значений..." /> : null}

          {!isValuesLoading && !selectedProperty ? (
            <EmptyState message="Выбери свойство, чтобы увидеть возможные значения." />
          ) : null}

          {!isValuesLoading && selectedProperty && items.length === 0 ? (
            <EmptyState message="Для выбранного свойства возможные значения отсутствуют." />
          ) : null}

          {!isValuesLoading && selectedProperty && items.length > 0 ? (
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
                    {items.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{formatPossibleValue(item)}</td>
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
          ) : null}
        </div>

        <div className="card card--compact">
          <h3>Добавить возможное значение</h3>

          {!selectedProperty ? (
            <EmptyState message="Сначала выбери свойство сверху." />
          ) : (
            <form className="expert-form" onSubmit={handleCreate}>
              <div className="expert-hint">
                Свойство: <strong>{selectedProperty.name}</strong>
                <br />
                Тип значения: <strong>{getValueTypeLabel(selectedProperty.valueType)}</strong>
              </div>

              {selectedProperty.valueType === "NUMERIC" ? (
                <div className="expert-two-columns">
                  <label className="field">
                    <span>Нижняя граница</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="Например: 0"
                      value={form.numericMin}
                      onChange={(e) => handleFormChange("numericMin", e.target.value)}
                      disabled={isSaving}
                    />
                  </label>

                  <label className="field">
                    <span>Верхняя граница</span>
                    <input
                      type="number"
                      step="any"
                      placeholder="Например: 35"
                      value={form.numericMax}
                      onChange={(e) => handleFormChange("numericMax", e.target.value)}
                      disabled={isSaving}
                    />
                  </label>
                </div>
              ) : (
                <label className="field">
                  <span>Название категориального значения</span>
                  <input
                    type="text"
                    placeholder="Например: Равномерное"
                    value={form.categoricalName}
                    onChange={(e) => handleFormChange("categoricalName", e.target.value)}
                    disabled={isSaving}
                  />
                </label>
              )}

              <div className="form-actions form-actions--between">
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={resetForm}
                  disabled={isSaving}
                >
                  Очистить
                </button>

                <button type="submit" className="button" disabled={isSaving}>
                  {isSaving ? "Сохранение..." : "Добавить"}
                </button>
              </div>
            </form>
          )}
        </div>
        </div>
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
