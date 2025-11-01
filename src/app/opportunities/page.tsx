import { PageHeader } from '@/components/layout/page-header';
import { OpportunityFinder } from './components/opportunity-finder';

export default function OpportunitiesPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Buscador de Oportunidades"
        description="Encuentra partidos con altas probabilidades para un tipo de apuesta específico."
      />
      <div className="mt-8">
        <OpportunityFinder />
      </div>
    </div>
  );
}
