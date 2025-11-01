import { PageHeader } from '@/components/layout/page-header';
import { CombinationForm } from './components/combination-form';

export default function CombinationsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Generador de Combinadas por IA"
        description="Selecciona partidos, elige apuestas y mira cómo crecen tus ganancias potenciales. Luego, deja que la IA optimice tu boleto."
      />
      <div className="mt-8">
        <CombinationForm />
      </div>
    </div>
  );
}
