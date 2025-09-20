'use client';

import { useEffect, useState } from 'react';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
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
  Binary,
} from 'lucide-react';
import { AssetDataTable } from './asset-data-table';
import { initialAssetLotPrecision, initialAssetPointValues } from '@/lib/asset-data';

const formSchema = z.object({
  capital: z.coerce.number().positive({ message: 'O capital deve ser positivo.' }),
  riskType: z.enum(['percentage', 'value']),
  riskValue: z.coerce.number().positive({ message: 'O valor do risco deve ser positivo.' }),
  riskPercentage: z.coerce
    .number()
    .min(0.1, { message: 'O risco deve ser de no mínimo 0.1%.' })
    .max(10, { message: 'O risco não pode exceder 10%.' }),
  assetTicker: z.string().min(1, { message: 'O ticker do ativo é obrigatório.' }),
  stopLoss: z.coerce.number().positive({ message: 'O stop loss deve ser positivo.' }),
  pointValue: z.coerce.number().positive({ message: 'O valor do ponto deve ser positivo.' }),
  rewardRatio: z.coerce.number().positive({ message: 'A relação de retorno deve ser positiva.' }),
  lotPrecision: z.coerce
    .number()
    .min(0, { message: 'A precisão não pode ser negativa.' })
    .max(8, { message: 'A precisão não pode exceder 8.' }),
});


type CalculationResult = {
  riskAmount: number;
  lotSize: number;
  potentialProfit: number;
  lotSizePrecision: number;
};

export type Asset = {
  ticker: string;
  pointValue: number;
  lotPrecision: number;
};


export default function RiskCalculator() {
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [aiInsight, setAiInsight] = useState<VolatilityAwareLeverageRecommendationOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const storedAssets = localStorage.getItem('riskwise-assets');
    if (storedAssets) {
      setAssets(JSON.parse(storedAssets));
    } else {
      const initialAssets = Object.keys(initialAssetPointValues).map(ticker => ({
        ticker,
        pointValue: initialAssetPointValues[ticker],
        lotPrecision: initialAssetLotPrecision[ticker],
      }));
      setAssets(initialAssets);
    }
  }, []);

  useEffect(() => {
    if (assets.length > 0) {
      localStorage.setItem('riskwise-assets', JSON.stringify(assets));
    }
  }, [assets]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      capital: 1000,
      riskType: 'value',
      riskPercentage: 1,
      riskValue: 10,
      assetTicker: 'XAU/USD',
      stopLoss: 100,
      pointValue: 1,
      rewardRatio: 2,
      lotPrecision: 2,
    },
  });

  const { watch, setValue } = form;
  const riskType = watch('riskType');
  const capital = watch('capital');
  const riskPercentage = watch('riskPercentage');
  const selectedAsset = watch('assetTicker');

  const assetPointValues = assets.reduce((acc, asset) => {
    acc[asset.ticker] = asset.pointValue;
    return acc;
  }, {} as Record<string, number>);

  const assetLotPrecision = assets.reduce((acc, asset) => {
    acc[asset.ticker] = asset.lotPrecision;
    return acc;
  }, {} as Record<string, number>);


  useEffect(() => {
    if (selectedAsset) {
      if (assetPointValues[selectedAsset]) {
        setValue('pointValue', assetPointValues[selectedAsset]);
      }
      if (assetLotPrecision[selectedAsset] !== undefined) {
        setValue('lotPrecision', assetLotPrecision[selectedAsset]);
      }
    }
  }, [selectedAsset, setValue, assets]);

  useEffect(() => {
    if (riskType === 'percentage') {
      const newRiskValue = (capital * riskPercentage) / 100;
      if (!isNaN(newRiskValue) && newRiskValue > 0) {
        setValue('riskValue', newRiskValue, { shouldValidate: true });
      }
    }
  }, [riskType, capital, riskPercentage, setValue]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    setAiInsight(null);
  
    try {
      const riskAmountValue = values.riskValue;
      const lotSize = riskAmountValue / (values.stopLoss * values.pointValue);
  
      if ((values.assetTicker === 'WINFUT' || values.assetTicker === 'WDOFUT') && lotSize < 1) {
        const suggestedStop = Math.floor(riskAmountValue / (1 * values.pointValue));
        toast({
          variant: 'destructive',
          title: 'Aviso de Lote Mínimo',
          description: `Lote de ${lotSize.toFixed(2)} é menor que 1. Para operar com 1 lote, seu stop deveria ser de no máximo ${suggestedStop} pontos.`,
          duration: Infinity,
        });
        setIsLoading(false);
        return;
      }
      
      const rewardRatioValue = values.rewardRatio;
      const potentialProfit = riskAmountValue * rewardRatioValue;
      
      setResult({
        riskAmount: riskAmountValue,
        lotSize,
        potentialProfit,
        lotSizePrecision: values.lotPrecision,
      });
  
      const insight = await volatilityAwareLeverageRecommendation({
        assetTicker: values.assetTicker,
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

  const handleSaveAsset = (assetToSave: Asset) => {
    const existingAssetIndex = assets.findIndex(asset => asset.ticker === assetToSave.ticker);
    if (existingAssetIndex > -1) {
      const updatedAssets = [...assets];
      updatedAssets[existingAssetIndex] = assetToSave;
      setAssets(updatedAssets);
    } else {
      setAssets([...assets, assetToSave]);
    }
  };

  const handleDeleteAsset = (ticker: string) => {
    setAssets(assets.filter(asset => asset.ticker !== ticker));
  };

  const sortedAssets = [...assets].sort((a, b) => a.ticker.localeCompare(b.ticker));


  return (
    <div className="space-y-8">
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
                    name="riskType"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel>Tipo de Risco</FormLabel>
                        <FormControl>
                          <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="flex space-x-4"
                          >
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="percentage" />
                              </FormControl>
                              <FormLabel className="font-normal">
                                Porcentagem
                              </FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <RadioGroupItem value="value" />
                              </FormControl>
                              <FormLabel className="font-normal">
                                Valor
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {riskType === 'percentage' && (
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
                )}

                <FormField
                  control={form.control}
                  name="riskValue"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2">
                        <DollarSign size={16} /> Valor em Risco ($)
                      </FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="ex: 100" 
                          {...field} 
                          readOnly={riskType === 'percentage'}
                          className={riskType === 'percentage' ? "font-medium bg-muted/50" : ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="assetTicker"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Landmark size={16} /> Ativo (Ticker)
                        </FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione um ativo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {sortedAssets.map(asset => (
                              <SelectItem key={asset.ticker} value={asset.ticker}>{asset.ticker}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="stopLoss"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Target size={16} /> Stop Loss (pontos)
                        </FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="ex: 150" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="lotPrecision"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <Binary size={16} /> Precisão do Lote
                        </FormLabel>
                        <FormControl>
                          <Input type="number" min="0" max="8" step="1" {...field} readOnly className="font-medium bg-muted/50" />
                        </FormControl>
                        <FormDescription>
                          Nº de casas decimais.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pointValue"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-2">
                          <DollarSign size={16} /> Valor do Ponto ($)
                        </FormLabel>
                        <FormControl>
                          <Input type="number" readOnly className="font-medium bg-muted/50" {...field} />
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
                        <Repeat size={16} /> Retorno/Risco (x)
                      </FormLabel>
                        <FormControl>
                        <Input type="number" placeholder="ex: 2" {...field} />
                      </FormControl>
                      <FormDescription>
                        Relação de 2 significa 2:1
                      </FormDescription>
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
                    <span className="text-muted-foreground">Tamanho do Lote (Contratos)</span>
                    <span className="font-bold text-lg text-primary font-headline">{result.lotSize.toFixed(result.lotSizePrecision)}</span>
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
      <AssetDataTable 
        assets={sortedAssets} 
        onSave={handleSaveAsset} 
        onDelete={handleDeleteAsset} 
      />
    </div>
  );
}
