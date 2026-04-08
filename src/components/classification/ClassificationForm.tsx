import { useMemo, useState } from "react";
import type { CarProperty } from "../../types/car-property";
import type { CarPropertyPossibleValue } from "../../types/car-property-possible-value";
import type {
  CarModelClassificationPropertyValue,
  CarModelClassificationRequest,
} from "../../types/classification";
import Toast from "../common/Toast";

interface ClassificationFormProps {
  properties: CarProperty[];
  possibleValues: CarPropertyPossibleValue[];
  onSubmit: (request: CarModelClassificationRequest) => Promise<void>;
  isLoading: boolean;
}

interface FormValues {
  [propertyCode: string]: string;
}

function getValueTypeLabel(valueType: CarProperty["valueType"]): string {
  return valueType === "NUMERIC" ? "Вещественный" : "Категориальный";
}

export default function ClassificationForm({
  properties,
  possibleValues,
  onSubmit,
  isLoading,
}: ClassificationFormProps) {
  const [values, setValues] = useState<FormValues>({});
  const [formError, setFormError] = useState("");
  const [selectedPropertyCode, setSelectedPropertyCode] = useState("");
  const activePropertyCode = selectedPropertyCode || properties[0]?.code || "";

  const categoricalValuesByPropertyCode = useMemo(() => {
    const map: Record<string, CarPropertyPossibleValue[]> = {};

    for (const property of properties) {
      if (property.valueType !== "CATEGORICAL") {
        continue;
      }

      map[property.code] = possibleValues
        .filter(
          (value) => value.property.code === property.code && !!value.categoricalCode
        )
        .sort((a, b) =>
          (a.categoricalName ?? a.categoricalCode ?? "").localeCompare(
            b.categoricalName ?? b.categoricalCode ?? "",
            "ru"
          )
        );
    }

    return map;
  }, [properties, possibleValues]);

  const selectedProperty =
    properties.find((property) => property.code === activePropertyCode) ?? null;

  const filledSummary = useMemo(() => {
    return properties
      .map((property) => {
        const rawValue = values[property.code]?.trim() ?? "";
        if (!rawValue) {
          return null;
        }

        if (property.valueType === "CATEGORICAL") {
          const selectedOption = (categoricalValuesByPropertyCode[property.code] ?? []).find(
            (option) => option.categoricalCode === rawValue
          );

          return {
            propertyCode: property.code,
            propertyName: property.name,
            displayValue:
              selectedOption?.categoricalName ??
              selectedOption?.categoricalCode ??
              rawValue,
          };
        }

        return {
          propertyCode: property.code,
          propertyName: property.name,
          displayValue: rawValue,
        };
      })
      .filter(Boolean) as Array<{
      propertyCode: string;
      propertyName: string;
      displayValue: string;
    }>;
  }, [properties, values, categoricalValuesByPropertyCode]);

  const handleChange = (propertyCode: string, value: string) => {
    setValues((prev) => ({
      ...prev,
      [propertyCode]: value,
    }));
  };

  const buildRequest = (): CarModelClassificationRequest | null => {
    const preparedProperties: CarModelClassificationPropertyValue[] = [];

    for (const property of properties) {
      const rawValue = values[property.code]?.trim() ?? "";

      if (!rawValue) {
        continue;
      }

      if (property.valueType === "NUMERIC") {
        const numericValue = Number(rawValue);

        if (Number.isNaN(numericValue)) {
          setFormError(`Свойство "${property.name}" должно содержать числовое значение.`);
          return null;
        }

        preparedProperties.push({
          propertyCode: property.code,
          numericValue,
        });
      }

      if (property.valueType === "CATEGORICAL") {
        preparedProperties.push({
          propertyCode: property.code,
          categoricalValueCode: rawValue,
        });
      }
    }

    if (preparedProperties.length === 0) {
      setFormError("Заполни хотя бы одно свойство.");
      return null;
    }

    return {
      properties: preparedProperties,
    };
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const request = buildRequest();
    if (!request) {
      return;
    }

    await onSubmit(request);
  };

  const handleReset = () => {
    setValues({});
    setFormError("");
  };

  const clearCurrentProperty = () => {
    if (!selectedProperty) {
      return;
    }

    setValues((prev) => ({
      ...prev,
      [selectedProperty.code]: "",
    }));
  };

  return (
    <form className="card" onSubmit={handleSubmit}>
      <div className="section-header">
        <div>
          <h3>Ввод свойств</h3>
          <p>
            Выбери свойство слева, введи его значение по центру и следи за
            общей сводкой справа.
          </p>
        </div>
      </div>

      <div className="classification-workspace">
        {/* колонка свойств */}
        <div className="classification-column">
          <div className="classification-column__title">Свойства</div>

          <div className="property-selector-list">
            {properties.map((property) => {
              const isActive = activePropertyCode === property.code;
              const hasValue = !!values[property.code]?.trim();

              return (
                <button
                  key={property.id}
                  type="button"
                  className={
                    isActive
                      ? "property-selector property-selector--active"
                      : "property-selector"
                  }
                  onClick={() => setSelectedPropertyCode(property.code)}
                  disabled={isLoading}
                >
                  <div className="property-selector__main">
                    <div className="property-selector__name">
                      {property.name}
                    </div>
                  </div>

                  <div className="property-selector__meta">
                    <span>{getValueTypeLabel(property.valueType)}</span>
                    {hasValue ? (
                      <span className="property-filled-mark">Заполнено</span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* колонка ввода */}
        <div className="classification-column">
          <div className="classification-column__title">
            Значение свойства
          </div>

          {selectedProperty ? (
            <div className="editor-card">
              <div className="editor-card__header">
                <div className="editor-card__title">
                  {selectedProperty.name}
                </div>
              </div>

              {selectedProperty.valueType === "NUMERIC" ? (
                <label className="field">
                  <span>Числовое значение</span>
                  <input
                    type="number"
                    step="any"
                    placeholder="Введите значение"
                    value={values[selectedProperty.code] ?? ""}
                    onChange={(e) =>
                      handleChange(selectedProperty.code, e.target.value)
                    }
                    disabled={isLoading}
                  />
                </label>
              ) : (
                <label className="field">
                  <span>Категориальное значение</span>
                  <select
                    value={values[selectedProperty.code] ?? ""}
                    onChange={(e) =>
                      handleChange(selectedProperty.code, e.target.value)
                    }
                    disabled={
                      isLoading ||
                      (categoricalValuesByPropertyCode[
                        selectedProperty.code
                      ] ?? []).length === 0
                    }
                  >
                    <option value="">Не выбрано</option>

                    {(categoricalValuesByPropertyCode[
                      selectedProperty.code
                    ] ?? []).map((option) => (
                      <option
                        key={option.id}
                        value={option.categoricalCode ?? ""}
                      >
                        {option.categoricalName ?? option.categoricalCode}
                      </option>
                    ))}
                  </select>

                  {(categoricalValuesByPropertyCode[
                    selectedProperty.code
                  ] ?? []).length === 0 ? (
                    <small className="field-hint field-hint--error">
                      Для этого свойства нет допустимых значений
                    </small>
                  ) : null}
                </label>
              )}

              <div className="editor-actions">
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={clearCurrentProperty}
                  disabled={isLoading}
                >
                  Очистить поле
                </button>
              </div>
            </div>
          ) : (
            <div className="state state--empty">Свойство не выбрано</div>
          )}
        </div>

        {/* колонка итог */}
        <div className="classification-column">
          <div className="classification-column__title">Итого</div>

          <div className="summary-card">
            {filledSummary.length > 0 ? (
              <div className="summary-list">
                {filledSummary.map((item) => (
                  <div key={item.propertyCode} className="summary-item">
                    <div className="summary-item__name">
                      {item.propertyName}
                    </div>
                    <div className="summary-item__value">
                      {item.displayValue}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="state state--empty">
                Пока нет заполненных свойств
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="form-actions form-actions--between">
        <button
          type="button"
          className="button button--secondary"
          onClick={handleReset}
          disabled={isLoading}
        >
          Очистить всё
        </button>

        <button type="submit" className="button" disabled={isLoading}>
          {isLoading ? "Определение..." : "Определить модель автомобиля"}
        </button>
      </div>

      <Toast
        message={formError}
        isVisible={Boolean(formError)}
        onClose={() => setFormError("")}
      />
    </form>
  );
}
