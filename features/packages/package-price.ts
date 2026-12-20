const bdt = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
})

export function formatPackagePrice(minorUnits: number) {
  return bdt.format(packagePriceInput(minorUnits))
}

export function packagePriceInput(minorUnits: number): `${number}` {
  const digits = String(minorUnits).padStart(3, "0")
  return `${digits.slice(0, -2)}.${digits.slice(-2)}` as `${number}`
}

export function parsePackagePrice(
  value: string,
  allowZero = false
): number | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return null
  const [whole, decimals = ""] = value.split(".")
  const minorUnits = Number(`${whole}${decimals.padEnd(2, "0")}`)
  return Number.isSafeInteger(minorUnits) && (allowZero || minorUnits > 0)
    ? minorUnits
    : null
}
