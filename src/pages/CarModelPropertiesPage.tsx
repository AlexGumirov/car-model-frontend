import { useEffect, useMemo, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { carModelsApi } from "../api/carModelsApi";
import { carPropertiesApi } from "../api/carPropertiesApi";
import { carModelPropertiesApi } from "../api/carModelPropertiesApi";
import type { CarModel } from "../types/car-model";
import type { CarProperty } from "../types/car-property";
import type { CarModelPropertyRequest } from "../types/car-model-property";
import { getApiErrorMessage } from "../utils/apiError";

export default function CarModelPropertiesPage() {
  const [carModels, setCarModels] = useState<CarModel[]>([]);
  const [properties, setProperties] = useState<CarProperty[]>([]);
  const [selectedCarModelId, setSelectedCarModelId] = useState<number | null>(null);
  const [linkedPropertyIds, setLinkedPropertyIds] = useState<number[]>([]);
  const [relationIdsByPropertyId, setRelationIdsByPropertyId] = useState<Record<number, number>>(
    {}
  );

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRelationsLoading, setIsRelationsLoading] = useState(false);
  const [processingPropertyId, setProcessingPropertyId] = useState<number | null>(null);

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const selectedCarModel = useMemo(() => {
    if (!selectedCarModelId) {
      return null;
    }

    return carModels.find((item) => item.id === selectedCarModelId) ?? null;
  }, [carModels, selectedCarModelId]);

  const loadRelations = async (carModelId: number) => {
    try {
      setIsRelationsLoading(true);
      setErrorMessage("");

      const response = await carModelPropertiesApi.findAllByCarModelId(carModelId);

      const nextLinkedPropertyIds = response.map((item) => item.property.id);
      const nextRelationIdsByPropertyId = response.reduce<Record<number, number>>((acc, item) => {
        acc[item.property.id] = item.id;
        return acc;
      }, {});

      setLinkedPropertyIds(nextLinkedPropertyIds);
      setRelationIdsByPropertyId(nextRelationIdsByPropertyId);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить связи модели автомобиля и свойств."));
      setLinkedPropertyIds([]);
      setRelationIdsByPropertyId({});
    } finally {
      setIsRelationsLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsInitialLoading(true);
        setErrorMessage("");

        const [classesResponse, propertiesResponse] = await Promise.all([
          carModelsApi.findAll(),
          carPropertiesApi.findAll(),
        ]);

        setCarModels(classesResponse);
        setProperties(propertiesResponse);
        setSelectedCarModelId((currentSelectedCarModelId) =>
          currentSelectedCarModelId ?? classesResponse[0]?.id ?? null
        );
      } catch (error: unknown) {
        setErrorMessage(
          getApiErrorMessage(error, "Не удалось загрузить модели автомобилей и свойства.")
        );
      } finally {
        setIsInitialLoading(false);
      }
    };

    void loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedCarModelId) {
      void loadRelations(selectedCarModelId);
    } else {
      setLinkedPropertyIds([]);
      setRelationIdsByPropertyId({});
    }
  }, [selectedCarModelId]);

  const handleAttach = async (propertyId: number) => {
    if (!selectedCarModelId) {
      return;
    }

    const payload: CarModelPropertyRequest = {
      carModelId: selectedCarModelId,
      propertyId,
    };

    try {
      setProcessingPropertyId(propertyId);
      setErrorMessage("");

      await carModelPropertiesApi.create(payload);
      setSuccessMessage("Свойство успешно привязано к модели автомобиля.");
      await loadRelations(selectedCarModelId);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось привязать свойство к модели автомобиля."));
    } finally {
      setProcessingPropertyId(null);
    }
  };

  const handleDetach = async (propertyId: number) => {
    const relationId = relationIdsByPropertyId[propertyId];
    if (!relationId || !selectedCarModelId) {
      return;
    }

    try {
      setProcessingPropertyId(propertyId);
      setErrorMessage("");

      await carModelPropertiesApi.delete(relationId);
      setSuccessMessage("Свойство успешно отвязано от модели автомобиля.");
      await loadRelations(selectedCarModelId);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось отвязать свойство от модели автомобиля."));
    } finally {
      setProcessingPropertyId(null);
    }
  };

  return (
    <div>
      <PageTitle
        title="Связи модель-свойство"
        subtitle="Выбери модель автомобиля и управляй свойствами, которые с ним связаны"
      />

      {isInitialLoading ? (
        <Loading text="Загрузка моделей автомобилей и характеристик..." />
      ) : null}

      {!isInitialLoading && carModels.length === 0 ? (
        <EmptyState message="Модели автомобилей отсутствуют." />
      ) : null}

      {!isInitialLoading && carModels.length > 0 ? (
        <div className="relation-layout">
          <div className="card relation-layout__sidebar">
            <h3>Модели автомобилей</h3>

            <div className="relation-class-list">
              {carModels.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={
                    selectedCarModelId === item.id
                      ? "relation-class-card relation-class-card--active"
                      : "relation-class-card"
                  }
                  onClick={() => setSelectedCarModelId(item.id)}
                >
                  <div className="relation-class-card__name">{item.name}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="card relation-layout__content">
            <div className="expert-list-header">
              <div>
                <h3>Связанные свойства</h3>
                {selectedCarModel ? (
                  <div className="expert-subtitle">{selectedCarModel.name}</div>
                ) : null}
              </div>

              {selectedCarModelId ? (
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => void loadRelations(selectedCarModelId)}
                  disabled={isRelationsLoading}
                >
                  Обновить
                </button>
              ) : null}
            </div>

            {isRelationsLoading ? <Loading text="Загрузка связанных свойств..." /> : null}

            {!isRelationsLoading && properties.length === 0 ? (
              <EmptyState message="Характеристики автомобилей отсутствуют." />
            ) : null}

            {!isRelationsLoading && properties.length > 0 ? (
              <div className="relation-properties-list">
                {properties.map((property) => {
                  const isLinked = linkedPropertyIds.includes(property.id);
                  const isProcessing = processingPropertyId === property.id;

                  return (
                    <div key={property.id} className="relation-property-card">
                      <div className="relation-property-card__content">
                        <div className="relation-property-card__name">{property.name}</div>
                        <div className="relation-property-card__meta">
                          {property.valueType === "NUMERIC"
                            ? "Вещественное"
                            : "Категориальное"}
                        </div>
                      </div>

                      <div className="relation-property-card__actions">
                        <span
                          className={
                            isLinked
                              ? "relation-status relation-status--linked"
                              : "relation-status relation-status--unlinked"
                          }
                        >
                          {isLinked ? "Связано" : "Не связано"}
                        </span>

                        {isLinked ? (
                          <button
                            type="button"
                            className="button button--danger button--small"
                            onClick={() => void handleDetach(property.id)}
                            disabled={isProcessing}
                          >
                            {isProcessing ? "Отвязка..." : "Отвязать"}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="button button--small"
                            onClick={() => void handleAttach(property.id)}
                            disabled={isProcessing}
                          >
                            {isProcessing ? "Привязка..." : "Привязать"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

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
