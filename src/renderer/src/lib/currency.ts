import { useSettingsStore } from '@/stores/settings-store'

export interface FormatCurrencyOptions {
  locale?: string
  currency?: string
  /**
   * If true, the input value is treated as cents (lowest subunit) and will be divided by 100 first.
   * Defaults to true.
   */
  useSubunits?: boolean
}

/**
 * Formats a numeric price into a localized currency string.
 * Uses standard Intl.NumberFormat which respects currency decimal rules.
 */
export function formatCurrency(
  value: number,
  options: FormatCurrencyOptions = {}
): string {
  const { locale = 'en-US', currency = 'MMK', useSubunits = true } = options
  const amount = useSubunits ? value / 100 : value

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency
    }).format(amount)
  } catch (error) {
    console.error('Failed to format currency:', error)
    return `${currency} ${amount.toFixed(2)}`
  }
}

/**
 * Reactive hook that reads the active settings from the global store
 * and returns a pre-configured format function.
 */
export function useFormatCurrency() {
  const settings = useSettingsStore((state) => state.settings)

  const locale = settings?.locale ?? 'en-US'
  const currency = settings?.currency ?? 'MMK'
  const useSubunits = settings?.use_subunits ?? true

  return (value: number, options?: Omit<FormatCurrencyOptions, 'locale' | 'currency'>) => {
    return formatCurrency(value, {
      locale,
      currency,
      useSubunits,
      ...options
    })
  }
}
