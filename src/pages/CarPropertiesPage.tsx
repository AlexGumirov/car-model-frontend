import { useEffect, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { carPropertiesApi } from "../api/carPropertiesApi";
import type {
  CarProperty,
  CarPropertyRequest,
  CarPropertyValueType,
} from "../types/car-property";
import { getApiErrorMessage } from "../utils/apiError";

interface CarPropertyFormState {
  name: string;
  valueType: CarPropertyValueType;
}

const INITIAL_FORM_STATE: CarPropertyFormState = {
  name: "",
  valueType: "NUMERIC",
};

function getValueTypeLabel(valueType: CarPropertyValueType): string {
  return valueType === "NUMERIC" ? "Вещественный" : "Категориальный";
}

export default function CarPropertiesPage() {
  const [items, setItems] = useState<CarProperty[]>([]);
  const [form, setForm] = useState<CarPropertyFormState>(INITIAL_FORM_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadItems = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const response = await carPropertiesApi.findAll();
      setItems(response);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить характеристики автомобилей."));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadItems();
  }, []);

  const handleChange = (field: keyof CarPropertyFormState, value: string) => {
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

    const payload: CarPropertyRequest = {
      name: form.name.trim(),
      valueType: form.valueType,
    };

    if (!payload.name) {
      setErrorMessage("Заполни название характеристики автомобиля.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await carPropertiesApi.create(payload);
      setSuccessMessage("Характеристика автомобиля успешно создана.");
      resetForm();
      await loadItems();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось создать характеристику автомобиля."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      setErrorMessage("");

      await carPropertiesApi.delete(id);
      setSuccessMessage("Характеристика автомобиля удалена.");
      await loadItems();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось удалить характеристику автомобиля."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageTitle
        title="Характеристики автомобилей"
        subtitle="Просмотр и создание характеристик автомобилей"
      />

      <div className="expert-stack">
        <div className="card">
          <div className="expert-list-header">
            <h3>Список характеристик автомобилей</h3>

            <button
              type="button"
              className="button button--secondary"
              onClick={() => void loadItems()}
              disabled={isLoading}
            >
              Обновить
            </button>
          </div>

          {isLoading ? <Loading text="Загрузка характеристик автомобилей..." /> : null}

          {!isLoading && items.length === 0 ? (
            <EmptyState message="Характеристики автомобилей отсутствуют." />
          ) : null}

          {!isLoading && items.length > 0 ? (
            <div className="table-scroll-area">
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>№</th>
                      <th>Название</th>
                      <th>Тип значения</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.name}</td>
                        <td>{getValueTypeLabel(item.valueType)}</td>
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

        <div className="card">
          <h3>Добавить характеристику автомобиля</h3>

          <form className="expert-form" onSubmit={handleCreate}>
            <label className="field">
              <span>Название</span>
              <input
                type="text"
                placeholder="Например: Мощность двигателя"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                disabled={isSaving}
              />
            </label>

            <div className="field">
              <span>Тип значения</span>

              <div className="type-cards">
                <button
                  type="button"
                  className={form.valueType === "NUMERIC" ? "type-card type-card--active" : "type-card"}
                  onClick={() => handleChange("valueType", "NUMERIC")}
                  disabled={isSaving}
                >
                  <div className="type-card__title">Вещественный</div>
                  <div className="type-card__description">Значение вводится числом</div>
                </button>

                <button
                  type="button"
                  className={
                    form.valueType === "CATEGORICAL" ? "type-card type-card--active" : "type-card"
                  }
                  onClick={() => handleChange("valueType", "CATEGORICAL")}
                  disabled={isSaving}
                >
                  <div className="type-card__title">Категориальный</div>
                  <div className="type-card__description">Значение выбирается из набора вариантов</div>
                </button>
              </div>
            </div>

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
                {isSaving ? "Сохранение..." : "Создать"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Toast message={errorMessage} isVisible={Boolean(errorMessage)} onClose={() => setErrorMessage("")} />

      <Toast
        message={successMessage}
        isVisible={Boolean(successMessage)}
        onClose={() => setSuccessMessage("")}
        variant="success"
      />
    </div>
  );
}
