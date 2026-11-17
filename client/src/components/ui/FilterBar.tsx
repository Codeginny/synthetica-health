'use client';

import { useId, useState } from 'react';
import { ChevronDown, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { APPOINTMENT_STATUSES, type AppointmentStatus, type DashboardFilters } from '@/types/analytics';
import { formatShortDate, isValidRange } from '@/lib/dates';
import { Button } from './Button';
import { STATUS_LABEL } from './StatusBadge';

export interface FilterBarProps {
  value: DashboardFilters;
  doctors: string[];
  onChange: (patch: Partial<DashboardFilters>) => void;
  onReset?: () => void;
  disabled?: boolean;
}

const field =
  'h-10 w-full rounded-control border border-line-strong bg-surface px-3 text-body text-content focus-visible:shadow-focus focus-visible:outline-none';

export function FilterBar({ value, doctors, onChange, onReset, disabled = false }: FilterBarProps) {
  const id = useId();
  const rangeError = !isValidRange(value.from, value.to);
  // En mobile los filtros arrancan plegados: los indicadores quedan arriba del pliegue.
  const [open, setOpen] = useState(false);
  const summary = [
    value.from && value.to ? `${formatShortDate(value.from)} – ${formatShortDate(value.to)}` : 'Sin fechas',
    value.doctor ?? 'Todos los profesionales',
    value.status ? STATUS_LABEL[value.status] : null,
  ].filter(Boolean).join(' · ');

  return (
    <div className="rounded-card border border-line bg-surface-raised p-gutter shadow-card">
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      aria-expanded={open}
      aria-controls={`${id}-form`}
      className="flex w-full items-center gap-3 text-left focus-visible:shadow-focus focus-visible:outline-none sm:hidden"
    >
      <SlidersHorizontal aria-hidden="true" className="h-4 w-4 shrink-0 text-accent" />
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-content">Filtros</span>
        <span className="block truncate text-caption text-content-muted">{summary}</span>
      </span>
      <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-content-muted transition-transform ${open ? 'rotate-180' : ''}`} />
    </button>
    <form
      id={`${id}-form`}
      role="search"
      aria-label="Filtros del dashboard"
      onSubmit={(e) => e.preventDefault()}
      className={`${open || rangeError ? 'mt-4 grid' : 'hidden'} gap-gutter sm:mt-0 sm:grid sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.3fr_1fr_auto] lg:items-end`}
    >
      <div>
        <label htmlFor={`${id}-from`} className="mb-1 block text-caption font-medium text-content-muted">Desde</label>
        <input
          id={`${id}-from`}
          type="date"
          className={field}
          value={value.from}
          max={value.to}
          disabled={disabled}
          aria-invalid={rangeError}
          aria-describedby={rangeError ? `${id}-range-err` : undefined}
          onChange={(e) => onChange({ from: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor={`${id}-to`} className="mb-1 block text-caption font-medium text-content-muted">Hasta</label>
        <input
          id={`${id}-to`}
          type="date"
          className={field}
          value={value.to}
          min={value.from}
          disabled={disabled}
          aria-invalid={rangeError}
          onChange={(e) => onChange({ to: e.target.value })}
        />
      </div>
      <div>
        <label htmlFor={`${id}-doctor`} className="mb-1 block text-caption font-medium text-content-muted">Profesional</label>
        <select
          id={`${id}-doctor`}
          className={field}
          value={value.doctor ?? ''}
          disabled={disabled}
          onChange={(e) => onChange({ doctor: e.target.value || null })}
        >
          <option value="">Todos</option>
          {doctors.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${id}-status`} className="mb-1 block text-caption font-medium text-content-muted">Estado</label>
        <select
          id={`${id}-status`}
          className={field}
          value={value.status ?? ''}
          disabled={disabled}
          onChange={(e) => onChange({ status: (e.target.value || null) as AppointmentStatus | null })}
        >
          <option value="">Todos</option>
          {APPOINTMENT_STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>
      {onReset && (
        <Button variant="ghost" onClick={onReset} disabled={disabled} aria-label="Restablecer filtros">
          <RotateCcw aria-hidden="true" className="h-4 w-4" /> Limpiar
        </Button>
      )}
      {rangeError && (
        <p id={`${id}-range-err`} role="alert" className="text-caption text-status-cancelled sm:col-span-2 lg:col-span-5">
          La fecha “Desde” debe ser anterior o igual a “Hasta”.
        </p>
      )}
    </form>
    </div>
  );
}
