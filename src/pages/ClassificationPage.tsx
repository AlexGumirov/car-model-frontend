import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PageTitle from "../components/common/PageTitle";
import ClassificationForm from "../components/classification/ClassificationForm";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { carModelClassificationApi } from "../api/carModelClassificationApi";
import { carPropertiesApi } from "../api/carPropertiesApi";
import { carPropertyPossibleValuesApi } from "../api/carPropertyPossibleValuesApi";
import type { CarProperty } from "../types/car-property";
import type { CarPropertyPossibleValue } from "../types/car-property-possible-value";
import type { CarModelClassificationRequest } from "../types/classification";
import { getApiErrorMessage } from "../utils/apiError";

export default function ClassificationPage() {
  const navigate = useNavigate();

  const [properties, setProperties] = useState<CarProperty[]>([]);
  const [possibleValues, setPossibleValues] = useState<CarPropertyPossibleValue[]>([]);
  const [loadError, setLoadError] = useState("");
  const [classificationError, setClassificationError] = useState("");
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isClassificationLoading, setIsClassificationLoading] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setIsInitialLoading(true);
        setLoadError("");

        const [propertiesResponse, possibleValuesResponse] = await Promise.all([
          carPropertiesApi.findAll(),
          carPropertyPossibleValuesApi.findAll(),
        ]);

        setProperties(propertiesResponse);
        setPossibleValues(possibleValuesResponse);
      } catch (error: unknown) {
        setLoadError(
          getApiErrorMessage(error, "Не удалось загрузить данные для формы классификации.")
        );
      } finally {
        setIsInitialLoading(false);
      }
    };

    void loadInitialData();
  }, []);

  const handleSubmit = async (request: CarModelClassificationRequest) => {
    try {
      setIsClassificationLoading(true);
      setClassificationError("");

      const response = await carModelClassificationApi.classify(request);

      navigate("/specialist/classification/result", {
        state: {
          result: response,
          request,
          propertiesMetadata: properties,
        },
      });
    } catch (error: unknown) {
      setClassificationError(getApiErrorMessage(error, "Не удалось выполнить классификацию."));
    } finally {
      setIsClassificationLoading(false);
    }
  };

  return (
    <div>
      <PageTitle
        title="Классификация модели автомобиля"
        subtitle="Введите значения характеристик и получите подходящие модели"
      />

      {isInitialLoading ? (
        <Loading text="Загрузка характеристик и допустимых значений..." />
      ) : null}

      {!isInitialLoading && !loadError ? (
        <ClassificationForm
          properties={properties}
          possibleValues={possibleValues}
          onSubmit={handleSubmit}
          isLoading={isClassificationLoading}
        />
      ) : null}

      <Toast message={loadError} isVisible={Boolean(loadError)} onClose={() => setLoadError("")} />

      <Toast
        message={classificationError}
        isVisible={Boolean(classificationError)}
        onClose={() => setClassificationError("")}
      />
    </div>
  );
}
