import { render, screen, within } from '@testing-library/react';
import { AppointmentsTable } from './AppointmentsTable';
import { generateAppointments } from '@/mocks/dashboard';

const rows = generateAppointments(new Date('2026-11-10T12:00:00'), 3);

describe('AppointmentsTable', () => {
  it('renderiza filas hasta el límite con headers semánticos', () => {
    render(<AppointmentsTable rows={rows} limit={5} />);
    const table = screen.getByRole('table');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(6);
    expect(within(table).getAllByRole('row')).toHaveLength(1 + 5);
    expect(screen.getByText(`Los 5 más recientes de ${rows.length} turnos del período`)).toBeInTheDocument();
  });

  it('usa el total del período cuando las filas llegan recortadas', () => {
    render(<AppointmentsTable rows={rows.slice(0, 3)} total={350} />);
    expect(screen.getByText('Los 3 más recientes de 350 turnos del período')).toBeInTheDocument();
  });

  it('en mobile muestra cada turno como tarjeta con su estado', () => {
    render(<AppointmentsTable rows={rows} limit={4} />);
    const list = screen.getByRole('list', { name: 'Turnos' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
  });

  it('muestra estado vacío', () => {
    render(<AppointmentsTable rows={[]} />);
    expect(screen.getByRole('status')).toHaveTextContent('No hay turnos');
  });
});
