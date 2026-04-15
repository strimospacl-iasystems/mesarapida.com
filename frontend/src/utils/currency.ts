/**
 * Formatea un valor numérico como moneda chilena (CLP).
 * Ejemplo: 1500 → "$1.500", 15000 → "$15.000"
 */
export function formatCLP(value: number): string {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}
