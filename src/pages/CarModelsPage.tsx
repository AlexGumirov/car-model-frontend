import { useEffect, useState } from "react";
import PageTitle from "../components/common/PageTitle";
import Loading from "../components/common/Loading";
import EmptyState from "../components/common/EmptyState";
import Toast from "../components/common/Toast";
import { carModelsApi } from "../api/carModelsApi";
import type { CarModel, CarModelRequest } from "../types/car-model";
import { getApiErrorMessage } from "../utils/apiError";

interface CarModelFormState {
  name: string;
}

const INITIAL_FORM_STATE: CarModelFormState = {
  name: "",
};

export default function CarModelsPage() {
  const [items, setItems] = useState<CarModel[]>([]);
  const [form, setForm] = useState<CarModelFormState>(INITIAL_FORM_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadItems = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const response = await carModelsApi.findAll();
      setItems(response);
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось загрузить модели автомобилей."));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadItems();
  }, []);

  const handleChange = (field: keyof CarModelFormState, value: string) => {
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

    const payload: CarModelRequest = {
      name: form.name.trim(),
    };

    if (!payload.name) {
      setErrorMessage("Заполни название модели автомобиля.");
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");

      await carModelsApi.create(payload);
      setSuccessMessage("Модель автомобиля успешно создана.");
      resetForm();
      await loadItems();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось создать модель автомобиля."));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setDeletingId(id);
      setErrorMessage("");

      await carModelsApi.delete(id);
      setSuccessMessage("Модель автомобиля удалена.");
      await loadItems();
    } catch (error: unknown) {
      setErrorMessage(getApiErrorMessage(error, "Не удалось удалить модель автомобиля."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <PageTitle title="Модели автомобилей" subtitle="Просмотр и создание моделей автомобилей" />

      <div className="expert-stack">
        <div className="card">
          <div className="expert-list-header">
            <h3>Список моделей автомобилей</h3>

            <button
              type="button"
              className="button button--secondary"
              onClick={() => void loadItems()}
              disabled={isLoading}
            >
              Обновить
            </button>
          </div>

          {isLoading ? <Loading text="Загрузка моделей автомобилей..." /> : null}

          {!isLoading && items.length === 0 ? (
            <EmptyState message="Модели автомобилей отсутствуют." />
          ) : null}

          {!isLoading && items.length > 0 ? (
            <div className="table-scroll-area">
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>№</th>
                      <th>Название</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.name}</td>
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
          <h3>Добавить модель автомобиля</h3>

          <form className="expert-form" onSubmit={handleCreate}>
            <label className="field">
              <span>Название</span>
              <input
                type="text"
                placeholder="Например: Toyota Camry XV70"
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                disabled={isSaving}
              />
            </label>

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
