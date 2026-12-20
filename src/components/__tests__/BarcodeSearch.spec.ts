import { describe, it, expect, vi, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import BarcodeSearch from '../BarcodeSearch.vue'

// Baut eine Antwort, wie fetch sie liefern würde (nur die Teile, die api.ts benutzt)
function fakeResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}

const nutella = { name: 'Nutella', category: 'Vorrat' }

describe('BarcodeSearch', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('fragt das Backend ohne Leerzeichen im Barcode und meldet das Produkt', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(200, nutella))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(BarcodeSearch)
    await wrapper.find('#barcode').setValue('4 008400 402222')
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/products\/4008400402222$/),
      expect.anything(),
    )
    expect(wrapper.emitted('found')).toEqual([[nutella]])
  })

  it('startet mit Enter nur eine Suche, auch wenn man zweimal drückt', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(200, nutella))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(BarcodeSearch)
    await wrapper.find('#barcode').setValue('4008400402222')
    const enter = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
    wrapper.find('#barcode').element.dispatchEvent(enter)
    wrapper.find('#barcode').trigger('keydown.enter')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(wrapper.emitted('found')).toEqual([[nutella]])
    // Enter und Klick sollen nur suchen, nicht das Formular abschicken
    expect(enter.defaultPrevented).toBe(true)
    expect(wrapper.find('button').attributes('type')).toBe('button')
  })

  it('fragt bei einem ungültigen Barcode nicht das Backend', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(BarcodeSearch)
    await wrapper.find('#barcode').setValue('12ab')
    await wrapper.find('button').trigger('click')
    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('8 bis 14 Ziffern')
  })

  it('zeigt einen Hinweis, wenn es kein Produkt zum Barcode gibt', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(404)))

    const wrapper = mount(BarcodeSearch)
    await wrapper.find('#barcode').setValue('00000000')
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Kein Produkt gefunden')
    expect(wrapper.emitted('found')).toBeUndefined()
  })

  it('zeigt eine Fehlermeldung, wenn Open Food Facts nicht antwortet', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(502)))

    const wrapper = mount(BarcodeSearch)
    await wrapper.find('#barcode').setValue('4008400402222')
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('klappt gerade nicht')
    expect(wrapper.emitted('found')).toBeUndefined()
  })
})
