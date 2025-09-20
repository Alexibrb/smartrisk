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
import { CardContent } from "./ui/card"
import type { Asset } from "./risk-calculator"
import { Button } from "./ui/button"
import { Pencil, Trash2 } from "lucide-react"

interface AssetDataTableProps {
    assets: Asset[];
    onEdit: (asset: Asset) => void;
    onDelete: (ticker: string) => void;
}

export function AssetDataTable({ assets, onEdit, onDelete }: AssetDataTableProps) {

  return (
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
                        <Button variant="ghost" size="icon" onClick={() => onEdit(asset)}>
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
  )
}
