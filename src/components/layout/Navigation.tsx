import { Link, NavLink } from "react-router-dom";

interface NavigationProps {
  role: "SPECIALIST" | "EXPERT";
}

const specialistNavItems = [{ to: "/specialist/classification", label: "Классификация" }];

const expertNavItems = [
  { to: "/expert/car-models", label: "Модели автомобилей" },
  { to: "/expert/car-properties", label: "Характеристики автомобилей" },
  { to: "/expert/car-model-properties", label: "Связи модель-свойство" },
  { to: "/expert/car-property-possible-values", label: "Возможные значения" },
  { to: "/expert/car-model-property-assignments", label: "Назначения значений" },
  { to: "/expert/knowledge-completeness", label: "Проверка полноты знаний" },
];

export default function Navigation({ role }: NavigationProps) {
  const navItems = role === "EXPERT" ? expertNavItems : specialistNavItems;

  return (
    <div className="nav-wrapper">
      <div className="nav-top">
        <Link to="/" className="nav__role-switch">
          Сменить роль
        </Link>
      </div>

      <div className="nav__section-title">Навигация</div>
      <nav className="nav">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? "nav__link nav__link--active" : "nav__link")}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="nav-footer">
        <div className="nav-footer__label">Sport Mode</div>
      </div>
    </div>
  );
}
