import RiskCalculator from '@/components/risk-calculator';
import { ThemeToggle } from '@/components/theme-toggle';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-6 md:p-8">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-5xl space-y-8">
        <header className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-6xl font-headline">
            Calculadora SmartRisk
          </h1>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Calcule o tamanho da sua posição com confiança. Tome decisões de negociação mais inteligentes com base na sua tolerância ao risco e capital.
          </p>
        </header>
        <RiskCalculator />
      </div>
    </main>
  );
}
