import { PageHeader } from '@/components/layout/page-header';
import { CombinationForm } from './components/combination-form';

export default function CombinationsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Generador de Combinaciones de Apuestas"
        description="Genera combinaciones de apuestas inteligentes para maximizar tus posibles ganancias."
      />
      <div className="mt-8">
        <CombinationForm />
      </div>
    </div>
  );
}
