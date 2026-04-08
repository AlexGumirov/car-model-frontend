import { useEffect } from "react";

type ToastVariant = "error" | "success";

interface ToastProps {
  message: string;
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
  variant?: ToastVariant;
  title?: string;
}

export default function Toast({
  message,
  isVisible,
  onClose,
  duration = 4000,
  variant = "error",
  title,
}: ToastProps) {
  useEffect(() => {
    if (!isVisible) {
      return;
    }

    const timer = window.setTimeout(() => {
      onClose();
    }, duration);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isVisible, duration, onClose]);

  if (!isVisible) {
    return null;
  }

  const resolvedTitle =
    title ?? (variant === "success" ? "Успешно" : "Ошибка");

  return (
    <div
      className={`toast toast--${variant}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="toast__content">
        <div className="toast__title">{resolvedTitle}</div>
        <div className="toast__message">{message}</div>
      </div>

      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Закрыть уведомление"
      >
        ×
      </button>
    </div>
  );
}