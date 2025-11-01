import { PageHeader } from '@/components/layout/page-header';
import { PredictionForm } from './components/prediction-form';

export default function PredictionsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="AI Predictions"
        description="Predict match outcomes using our advanced AI model."
      />
      <div className="mt-8">
        <PredictionForm />
      </div>
    </div>
  );
}
