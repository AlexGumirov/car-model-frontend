import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import HomePage from "./pages/HomePage";
import ClassificationPage from "./pages/ClassificationPage";
import ClassificationResultPage from "./pages/ClassificationResultPage";
import CarModelsPage from "./pages/CarModelsPage";
import CarPropertiesPage from "./pages/CarPropertiesPage";
import CarModelPropertiesPage from "./pages/CarModelPropertiesPage";
import CarPropertyPossibleValuesPage from "./pages/CarPropertyPossibleValuesPage";
import CarModelPropertyAssignmentsPage from "./pages/CarModelPropertyAssignmentsPage";
import KnowledgeCompletenessPage from "./pages/KnowledgeCompletenessPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route path="/specialist" element={<AppLayout role="SPECIALIST" />}>
        <Route path="classification" element={<ClassificationPage />} />
        <Route path="classification/result" element={<ClassificationResultPage />} />
        <Route index element={<Navigate to="/specialist/classification" replace />} />
      </Route>

      <Route path="/expert" element={<AppLayout role="EXPERT" />}>
        <Route path="car-models" element={<CarModelsPage />} />
        <Route path="car-properties" element={<CarPropertiesPage />} />
        <Route path="car-model-properties" element={<CarModelPropertiesPage />} />
        <Route
          path="car-property-possible-values"
          element={<CarPropertyPossibleValuesPage />}
        />
        <Route
          path="car-model-property-assignments"
          element={<CarModelPropertyAssignmentsPage />}
        />
        <Route path="knowledge-completeness" element={<KnowledgeCompletenessPage />} />
        <Route index element={<Navigate to="/expert/car-models" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
