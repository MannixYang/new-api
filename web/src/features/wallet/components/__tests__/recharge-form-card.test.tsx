/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { describe, expect, test } from 'vitest'

const { act } = await import('react')
const { createRoot } = await import('react-dom/client')
const { createInstance } = await import('i18next')
const { I18nextProvider, initReactI18next } = await import('react-i18next')
const { RechargeFormCard } = await import('../recharge-form-card')

const i18n = createInstance()
await i18n.use(initReactI18next).init({
  lng: 'zh',
  resources: {
    zh: {
      translation: {
        'Add Funds': '添加资金',
      },
    },
  },
})

const reactTestGlobals = globalThis as typeof globalThis & {
  IS_REACT_ACT_ENVIRONMENT?: boolean
}
reactTestGlobals.IS_REACT_ACT_ENVIRONMENT = true

describe('wallet add funds card', () => {
  test('shows token amounts and RMB prices from configured payment data', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <RechargeFormCard
            topupInfo={{
              enable_online_topup: true,
              enable_stripe_topup: true,
              pay_methods: [{ name: 'Alipay', type: 'alipay' }],
              min_topup: 1,
              stripe_min_topup: 1,
              amount_options: [30, 100],
              discount: { 30: 0.8, 100: 0.72 },
              enable_redemption: true,
            }}
            presetAmounts={[
              { value: 30, discount: 0.8 },
              { value: 100, discount: 0.72 },
            ]}
            selectedPreset={null}
            onSelectPreset={() => {}}
            topupAmount={30}
            customAmount={20}
            onTopupAmountChange={() => {}}
            onCustomAmountChange={() => {}}
            paymentAmount={10}
            calculating={false}
            onPaymentMethodSelect={() => {}}
            paymentLoading={null}
            redemptionCode=''
            onRedemptionCodeChange={() => {}}
            onRedeem={() => {}}
            redeeming={false}
            loading={false}
            priceRatio={0.5}
          />
        </I18nextProvider>
      )
    })

    const text = container.textContent ?? ''
    expect(text).toContain('Alipay')
    expect(text).toContain('$30')
    expect(text).toContain('Pay 12 RMB')
    expect(text).toContain('$100')
    expect(text).toContain('Pay 36 RMB')
    expect(text).toContain('Amount to pay:10 RMB')
    expect(container.querySelector('input')?.getAttribute('value')).toBe('20')

    await act(async () => root.unmount())
    container.remove()
  })

  test('keeps custom token amount when a preset is selected', async () => {
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    let selectedValue = 0
    let customInputChanged = false

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <RechargeFormCard
            topupInfo={{
              enable_online_topup: true,
              enable_stripe_topup: false,
              pay_methods: [{ name: 'Alipay', type: 'alipay' }],
              min_topup: 1,
              stripe_min_topup: 1,
              amount_options: [30, 100],
              discount: { 30: 0.8, 100: 0.72 },
              enable_redemption: true,
            }}
            presetAmounts={[
              { value: 30, discount: 0.8 },
              { value: 100, discount: 0.72 },
            ]}
            selectedPreset={null}
            onSelectPreset={(preset) => {
              selectedValue = preset.value
            }}
            topupAmount={20}
            customAmount={20}
            onTopupAmountChange={() => {
              customInputChanged = true
            }}
            onCustomAmountChange={() => {}}
            paymentAmount={10}
            calculating={false}
            onPaymentMethodSelect={() => {}}
            paymentLoading={null}
            redemptionCode=''
            onRedemptionCodeChange={() => {}}
            onRedeem={() => {}}
            redeeming={false}
            loading={false}
            priceRatio={0.5}
          />
        </I18nextProvider>
      )
    })

    const presetButton = [...container.querySelectorAll('button')].find(
      (button) => button.textContent?.includes('$100')
    )
    expect(presetButton).toBeDefined()

    await act(async () => {
      presetButton?.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(selectedValue).toBe(100)
    expect(customInputChanged).toBe(false)
    expect(container.querySelector('input')?.getAttribute('value')).toBe('20')
    expect(container.textContent).toContain('Amount to pay:10 RMB')

    await act(async () => root.unmount())
    container.remove()
  })
})
