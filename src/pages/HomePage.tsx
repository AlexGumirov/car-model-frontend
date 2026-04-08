import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="home-page">
      <div className="home-card">
        <div className="home-card__eyebrow">CAR ATLAS PLATFORM</div>
        <div className="home-card__content">
          <h1>Экспертная система классификации спортивных автомобилей</h1>
          <p>
            Выберите режим. Специалист быстро подбирает наиболее подходящую модель,
            эксперт управляет базой знаний и справочниками.
          </p>
        </div>

        <div className="home-actions">
          <Link to="/expert/car-models" className="home-button home-button--secondary">
            <span className="home-button__title">Эксперт</span>
            <span className="home-button__subtitle">Управление справочниками и знаниями</span>
          </Link>

          <Link to="/specialist/classification" className="home-button">
            <span className="home-button__title">Специалист</span>
            <span className="home-button__subtitle">Подбор модели по параметрам</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
