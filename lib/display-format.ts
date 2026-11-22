const numbers = new Intl.NumberFormat('ar-EG-u-nu-arab')
const percentages = new Intl.NumberFormat('ar-EG-u-nu-arab', { style: 'percent', maximumFractionDigits: 0 })

export function formatNumber(value: number) {
  return numbers.format(value)
}

export function formatPercent(value: number) {
  return percentages.format(value / 100)
}

export function formatClock(value: string) {
  return value.replace(/\d/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)])
}
