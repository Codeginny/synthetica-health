'use client';

import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { SpecialtyPoint } from '@/types/analytics';
import { formatPercent } from '@/lib/dates';
import { Card } from './Card';
import { Skeleton } from './Skeleton';
import { EmptyState } from './StateMessage';
import { chartAxis, tokenColor, tooltipStyle } from './chartTheme';

export interface SpecialtyChartProps {
  data: SpecialtyPoint[];
  loading?: boolean;
  height?: number;
}

const rate = (e: SpecialtyPoint): number => (e.total ? Math.round((e.cancelados / e.total) * 1000) / 10 : 0);

/**
 * Tasa de cancelación por especialidad, de mayor a menor. Se compara la tasa y no los totales:
 * con barras de "turnos" al lado, los cancelados (el dato que importa) quedaban diminutos.
 */
export function SpecialtyChart({ data, loading = false, height = 280 }: SpecialtyChartProps) {
  const sorted = data.filter((e) => e.total > 0).map((e) => ({ ...e, tasa: rate(e) })).sort((a, b) => b.tasa - a.tasa);
  const total = sorted.reduce((acc, e) => acc + e.total, 0);
  const promedio = total ? Math.round((sorted.reduce((acc, e) => acc + e.cancelados, 0) / total) * 1000) / 10 : 0;
  const top = sorted[0];
  return (
    <Card title="Cancelaciones por especialidad" description={`% de turnos cancelados; la línea marca el promedio (${formatPercent(promedio)})`}>
      {loading ? (
        <Skeleton className="w-full" style={{ height }} />
      ) : sorted.length === 0 ? (
        <EmptyState message="Sin datos por especialidad" />
      ) : (
        <figure
          role="img"
          aria-label={`Barras horizontales de tasa de cancelación. Mayor: ${top?.especialidad} con ${formatPercent(top?.tasa ?? 0)} (${top?.cancelados} de ${top?.total} turnos)`}
          style={{ height }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 48, left: 8, bottom: 0 }}>
              <CartesianGrid stroke={tokenColor('line')} strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tickFormatter={(v: number) => `${v}%`} {...chartAxis} />
              <YAxis type="category" dataKey="especialidad" width={96} {...chartAxis} />
              <Tooltip
                formatter={(v, _n, item) => [`${formatPercent(Number(v))} (${item.payload.cancelados} de ${item.payload.total})`, 'Cancelados']}
                cursor={{ fill: tokenColor('brand-200', 0.25) }}
                {...tooltipStyle}
              />
              <ReferenceLine x={promedio} stroke={tokenColor('content-subtle')} strokeDasharray="4 4" />
              <Bar dataKey="tasa" name="% cancelados" fill={tokenColor('chart-4')} radius={[0, 6, 6, 0]} isAnimationActive={false}>
                <LabelList dataKey="tasa" position="right" formatter={(v) => formatPercent(Number(v))} fill={tokenColor('content-muted')} fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </figure>
      )}
    </Card>
  );
}
