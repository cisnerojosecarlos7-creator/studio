import { PageHeader } from '@/components/layout/page-header';
import { PredictionForm } from './components/prediction-form';

export default function PredictionsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Predicciones de IA"
        description="Selecciona un partido de la lista para obtener un análisis y predicción detallada."
      />
      <div className="mt-8">
        <PredictionForm />
      </div>
    </div>
  );
}
