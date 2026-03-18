export function formatNaira(value: number | string | null | undefined): string {
  const numberValue = Number(value ?? 0)
  if (Number.isNaN(numberValue)) return '₦0'
  return numberValue.toLocaleString('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  })
}
