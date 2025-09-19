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
  capital: z.coerce.number().positive({ message: 'Capital must be positive.' }),
  riskPercentage: z.coerce
    .number()
    .min(0.1, { message: 'Risk must be at least 0.1%.' })
    .max(10, { message: 'Risk cannot exceed 10%.' }),
  assetClass: z.enum(['Indices', 'Forex', 'Commodities', 'Crypto']),
  stopLoss: z.coerce.number().positive({ message: 'Stop loss must be positive.' }),
  pipValue: z.coerce.number().positive({ message: 'Pip/Point value must be positive.' }),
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
  const stopLossLabel = assetClass === 'Forex' ? 'Stop Loss (pips)' : 'Stop Loss (points)';
  const pipValueLabel = assetClass === 'Forex' ? 'Pip Value ($)' : 'Point Value ($)';
  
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
      console.error('Calculation or AI call failed:', error);
      toast({
        variant: 'destructive',
        title: 'An error occurred',
        description: 'Failed to get AI insights. Please try again.',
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
            Trade Parameters
          </CardTitle>
          <CardDescription>
            Enter your trading parameters to calculate the optimal position size.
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
                        <Input type="number" placeholder="e.g., 10000" {...field} />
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
                        <Percent size={16} /> Risk per Trade (%)
                      </FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="e.g., 1" step="0.1" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="p-4 text-center bg-muted/50 rounded-lg border">
                <p className="text-sm text-muted-foreground">Amount at Risk</p>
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
                      <Landmark size={16} /> Asset Class
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an asset class" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Indices">Indices</SelectItem>
                        <SelectItem value="Forex">Forex</SelectItem>
                        <SelectItem value="Commodities">Commodities</SelectItem>
                        <SelectItem value="Crypto">Crypto</SelectItem>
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
                        <Input type="number" placeholder="e.g., 20" {...field} />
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
                        <Input type="number" placeholder="e.g., 10" {...field} />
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
                      <Repeat size={16} /> Risk/Reward Ratio
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a ratio" />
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
                {isLoading ? 'Calculating...' : 'Calculate Position Size'}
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
              Calculation Results
            </CardTitle>
            <CardDescription>
              Your calculated position size based on your parameters.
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
                  <span className="text-muted-foreground">Lot Size</span>
                  <span className="font-bold text-lg text-primary font-headline">{result.lotSize.toFixed(4)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-muted-foreground">Amount at Risk</span>
                  <span className="font-bold text-lg text-primary font-headline">${result.riskAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg border">
                  <span className="text-muted-foreground">Potential Profit</span>
                  <span className="font-bold text-lg text-primary font-headline">${result.potentialProfit.toFixed(2)}</span>
                </div>
              </div>
            )}
            {!isLoading && !result && (
              <div className="text-center text-muted-foreground py-10">
                <p>Your results will appear here once you calculate.</p>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center gap-2 font-headline">
              <BrainCircuit className="text-accent" />
              AI-Powered Insights
            </CardTitle>
            <CardDescription>
              Leverage and volatility analysis for your selected trade.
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
                  <h4 className="font-medium">Leverage Recommendation</h4>
                  <p className="text-muted-foreground">{aiInsight.leverageRecommendation}</p>
                </div>
                <Separator />
                <div>
                  <h4 className="font-medium flex items-center gap-1">
                    <AlertTriangle size={16} className="text-accent" /> Volatility Warning
                  </h4>
                  <p className="text-muted-foreground">{aiInsight.volatilityWarning}</p>
                </div>
              </div>
            )}
            {!isLoading && !aiInsight && (
              <div className="text-center text-muted-foreground pt-4 pb-8">
                <p>AI insights will be generated with your results.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
