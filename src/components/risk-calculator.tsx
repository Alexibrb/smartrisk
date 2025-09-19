'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import {
  volatilityAwareLeverageRecommendation,
  type VolatilityAwareLeverageRecommendationOutput,
} from '@/ai/flows/volatility-aware-leverage-recommendation';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  AlertTriangle,
  BrainCircuit,
  Calculator,
  DollarSign,
  Landmark,
  Percent,
  Repeat,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';

const formSchema = z.object({
  capital: z.coerce.number().positive({ message: 'O capital deve ser positivo.' }),
  riskPercentage: z.coerce
    .number()
    .min(0.1, { message: 'O risco deve ser de no mínimo 0.1%.' })
    .max(10, { message: 'O risco não pode exceder 10%.' }),
  assetClass: z.enum(['Indices', 'Forex', 'Commodities', 'Crypto']),
  stopLoss: z.coerce.number().positive({ message: 'O stop loss deve ser positivo.' }),
  pipValue: z.coerce.number().positive({ message: 'O valor do pip/ponto deve ser positivo.' }),
  rewardRatio: z.enum(['2x', '3x', '4x']),
});

type CalculationResult = {
  riskAmount: number;
  lotSize: number;
  potentialProfit: number;
};

export default function RiskCalculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiInsight, setAiInsight] = useState<VolatilityAwareLeverageRecommendationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      capital: 10000,
      riskPercentage: 1,
      assetClass: 'Forex',
      stopLoss: 20,
      pipValue: 10,
      rewardRatio: '2x',
    },
  });

  const assetClass = form.watch('assetClass');
  const stopLossLabel = assetClass === 'Forex' ? 'Stop Loss (pips)' : 'Stop Loss (pontos)';
  const pipValueLabel = assetClass === 'Forex' ? 'Valor do Pip ($)' : 'Valor do Ponto ($)';
  
  const riskAmount = form.watch('capital') * (form.watch('riskPercentage') / 100);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    setAiInsight(null);

    try {
      // Perform calculation
      const riskAmountValue = values.capital * (values.riskPercentage / 100);
      const lotSize = riskAmountValue / (values.stopLoss * values.pipValue);
      const rewardRatioValue = parseInt(values.rewardRatio.replace('x', ''), 10);
      const potentialProfit = riskAmountValue * rewardRatioValue;

      setResult({
        riskAmount: riskAmountValue,
        lotSize,
        potentialProfit,
      });

      // Fetch AI insights
      const insight = await volatilityAwareLeverageRecommendation({
        assetClass: values.assetClass,
        rewardRatio: values.rewardRatio,
      });
      setAiInsight(insight);
    } catch (error) {
      console.error('Cálculo ou chamada de IA falhou:', error);
      toast({
        variant: 'destructive',
        title: 'Ocorreu um erro',
        description: 'Falha ao obter insights de IA. Por favor, tente novamente.',
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <Card className="w-full shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-headline">
            <Calculator className="text-primary" />
            Parâmetros de Negociação
          </CardTitle>
          <CardDescription>
            Insira seus parâmetros de negociação para calcular o tamanho ideal da posição.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="capital"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Wallet size={16} /> Capital ($)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="ex: 10000" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="riskPercentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Percent size={16} /> Risco por Operação (%)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="ex: 1" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="p-4 text-center bg-muted/50 rounded-lg border">
                <p className="text-sm text-muted-foreground">Valor em Risco</p>
                <p className="text-2xl font-bold text-primary font-headline">
                  ${isNaN(riskAmount) ? '0.00' : riskAmount.toFixed(2)}
                </p>
              </div>

              <FormField
                control={form.control}
                name="assetClass"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Landmark size={16} /> Classe de Ativo
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma classe de ativo" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Indices">Índices</SelectItem>
                        <SelectItem value="Forex">Forex</SelectItem>
                        <SelectItem value="Commodities">Commodities</SelectItem>
                        <SelectItem value="Crypto">Cripto</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="stopLoss"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <Target size={16} /> {stopLossLabel}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="ex: 20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="pipValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <DollarSign size={16} /> {pipValueLabel}
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="ex: 10" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="rewardRatio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Repeat size={16} /> Relação Risco/Retorno
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione uma proporção" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="2x">2:1</SelectItem>
                        <SelectItem value="3x">3:1</SelectItem>
                        <SelectItem value="4x">4:1</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full text-lg py-6" disabled={isLoading}>
                {isLoading ? 'Calculando...' : 'Calcular Tamanho da Posição'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <div className="w-full space-y-8">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline">
              <TrendingUp className="text-accent" />
              Resultados do Cálculo
            </CardTitle>
            <CardDescription>
              O tamanho da sua posição calculado com base nos seus parâmetros.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && !result && (
              <div className="space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            )}
            {result && !isLoading && (
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-muted-foreground">Tamanho do Lote</span>
                  <span className="font-bold text-lg text-primary font-headline">{result.lotSize.toFixed(4)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-muted-foreground">Valor em Risco</span>
                  <span className="font-bold text-lg text-primary font-headline">${result.riskAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-muted-foreground">Lucro Potencial</span>
                  <span className="font-bold text-lg text-primary font-headline">${result.potentialProfit.toFixed(2)}</span>
                </div>
              </div>
            )}
            {!isLoading && !result && (
              <div className="text-center text-muted-foreground py-10">
                <p>Seus resultados aparecerão aqui assim que você calcular.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2 font-headline">
              <BrainCircuit className="text-accent" />
              Insights com IA
            </CardTitle>
            <CardDescription>
              Análise de alavancagem e volatilidade para a sua negociação.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-4 pt-2">
                <div className="space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
                 <div className="space-y-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            )}
            {aiInsight && !isLoading && (
              <div className="space-y-4 pt-2">
                <div>
                  <h4 className="font-medium">Recomendação de Alavancagem</h4>
                  <p className="text-muted-foreground">{aiInsight.leverageRecommendation}</p>
                </div>
                <Separator />
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <AlertTriangle size={16} className="text-accent" /> Aviso de Volatilidade
                  </h4>
                  <p className="text-muted-foreground">{aiInsight.volatilityWarning}</p>
                </div>
              </div>
            )}
            {!isLoading && !aiInsight && (
              <div className="text-center text-muted-foreground pt-4 pb-8">
                <p>Os insights de IA serão gerados com seus resultados.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
