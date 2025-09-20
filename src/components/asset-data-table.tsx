"use client"

import * as React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import type { Asset } from "./risk-calculator"
import { Button } from "./ui/button"
import { Database, Pencil, PlusCircle, Trash2 } from "lucide-react"
import { AssetFormDialog } from "./asset-form-dialog"

interface AssetDataTableProps {
    assets: Asset[];
    onSave: (asset: Asset) => void;
    onDelete: (ticker: string) => void;
}

export function AssetDataTable({ assets, onSave, onDelete }: AssetDataTableProps) {
    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingAsset, setEditingAsset] = React.useState<Asset | undefined>(undefined);

    const handleAddNew = () => {
        setEditingAsset(undefined);
        setIsDialogOpen(true);
    }

    const handleEdit = (asset: Asset) => {
        setEditingAsset(asset);
        setIsDialogOpen(true);
    }

    const handleSave = (asset: Asset) => {
        onSave(asset);
        setIsDialogOpen(false);
    }


  return (
    <>
    <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 font-headline">
              <Database className="text-primary" />
              Dados dos Ativos
            </CardTitle>
            <CardDescription>
            Consulte, adicione, edite ou exclua a precisão do lote e o valor do ponto para cada ativo.
            </CardDescription>
          </div>
          <Button onClick={handleAddNew}><PlusCircle className="mr-2 h-4 w-4" /> Adicionar Ativo</Button>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Ticker do Ativo</TableHead>
                <TableHead className="text-right">Precisão do Lote</TableHead>
                <TableHead className="text-right">Valor do Ponto ($)</TableHead>
                <TableHead className="text-right w-[140px]">Ações</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {assets.map((asset) => (
                <TableRow key={asset.ticker}>
                    <TableCell className="font-medium">{asset.ticker}</TableCell>
                    <TableCell className="text-right">{asset.lotPrecision}</TableCell>
                    <TableCell className="text-right">{asset.pointValue}</TableCell>
                    <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(asset)}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => onDelete(asset.ticker)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
    </Card>
    <AssetFormDialog
        isOpen={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onSave={handleSave}
        asset={editingAsset}
    />
    </>
  )
}
