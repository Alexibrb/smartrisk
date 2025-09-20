"use client"

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card"
import { assetLotPrecision, assetPointValues } from "@/lib/asset-data";

const assets = Object.keys(assetPointValues).map(ticker => ({
  ticker,
  precision: assetLotPrecision[ticker],
  pointValue: assetPointValues[ticker],
}));

export function AssetDataTable() {
  return (
    <Card className="shadow-lg">
        <CardHeader>
            <CardTitle>Dados dos Ativos</CardTitle>
            <CardDescription>
            Consulte a precisão do lote e o valor do ponto para cada ativo.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Ticker do Ativo</TableHead>
                <TableHead className="text-right">Precisão do Lote</TableHead>
                <TableHead className="text-right">Valor do Ponto ($)</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {assets.map((asset) => (
                <TableRow key={asset.ticker}>
                    <TableCell className="font-medium">{asset.ticker}</TableCell>
                    <TableCell className="text-right">{asset.precision}</TableCell>
                    <TableCell className="text-right">{asset.pointValue}</TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        </CardContent>
    </Card>
  )
}
