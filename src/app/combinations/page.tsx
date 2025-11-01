import { PageHeader } from '@/components/layout/page-header';
import { CombinationForm } from './components/combination-form';

export default function CombinationsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader
        title="Bet Combination Generator"
        description="Generate smart bet combinations to maximize your potential returns."
      />
      <div className="mt-8">
        <CombinationForm />
      </div>
    </div>
  );
}
