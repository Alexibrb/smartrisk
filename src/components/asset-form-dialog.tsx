"use client"

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import type { Asset } from "./risk-calculator";
import { useEffect } from "react";

const assetFormSchema = z.object({
  ticker: z.string().min(1, "O ticker é obrigatório."),
  lotPrecision: z.coerce.number().int().min(0, "A precisão deve ser no mínimo 0."),
  pointValue: z.coerce.number().positive("O valor do ponto deve ser positivo."),
});

type AssetFormValues = z.infer<typeof assetFormSchema>;

interface AssetFormDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (asset: Asset) => void;
  asset?: Asset;
}

export function AssetFormDialog({ isOpen, onOpenChange, onSave, asset }: AssetFormDialogProps) {
  const form = useForm<AssetFormValues>({
    resolver: zodResolver(assetFormSchema),
    defaultValues: asset || {
      ticker: "",
      lotPrecision: 0,
      pointValue: 0,
    },
  });

  useEffect(() => {
    form.reset(asset || {
        ticker: "",
        lotPrecision: 0,
        pointValue: 0,
    });
  }, [asset, form, isOpen]);


  const onSubmit = (values: AssetFormValues) => {
    onSave(values);
  };

  const isEditing = !!asset;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Editar Ativo" : "Adicionar Novo Ativo"}</DialogTitle>
          <DialogDescription>
            {isEditing ? "Altere os detalhes do ativo abaixo." : "Preencha os detalhes do novo ativo abaixo."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="ticker"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ticker do Ativo</FormLabel>
                  <FormControl>
                    <Input placeholder="ex: WINFUT" {...field} readOnly={isEditing} className={isEditing ? "font-medium bg-muted/50" : ""} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lotPrecision"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Precisão do Lote (casas decimais)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pointValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valor do Ponto ($)</FormLabel>
                  <FormControl>
                    <Input type="number" step="any" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit">{isEditing ? "Salvar Alterações" : "Adicionar Ativo"}</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
