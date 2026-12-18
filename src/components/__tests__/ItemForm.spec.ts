import { describe, it, expect, vi, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import ItemForm from '../ItemForm.vue'

// Baut eine Antwort, wie fetch sie liefern würde (nur die Teile, die api.ts benutzt)
function fakeResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}

describe('ItemForm', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('schickt Name, Menge und Kategorie per POST und meldet das gespeicherte Item', async () => {
    // fetch mocken, damit der Test kein echtes Backend braucht
    const saved = { id: 5, name: 'Butter', quantity: 2, category: 'Milchprodukte', done: false }
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(201, saved))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemForm)
    await wrapper.find('#item-name').setValue('Butter')
    await wrapper.find('#item-quantity').setValue(2)
    await wrapper.find('#item-category').setValue('Milchprodukte')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/items'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          name: 'Butter',
          quantity: 2,
          category: 'Milchprodukte',
          done: false,
        }),
      }),
    )
    expect(wrapper.emitted('created')?.[0]).toEqual([saved])
  })

  it('schickt bei leerem Namen nichts ab und zeigt einen Hinweis', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemForm)
    await wrapper.find('form').trigger('submit')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('Namen')
  })

  it('schickt bei Menge 0 nichts ab', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemForm)
    await wrapper.find('#item-name').setValue('Butter')
    await wrapper.find('#item-quantity').setValue(0)
    await wrapper.find('form').trigger('submit')

    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('zeigt eine Fehlermeldung, wenn das Backend die Eingabe ablehnt', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(400))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemForm)
    await wrapper.find('#item-name').setValue('Butter')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Speichern fehlgeschlagen')
    expect(wrapper.emitted('created')).toBeUndefined()
  })

  it('übernimmt Name und Kategorie aus der Barcode-Suche', async () => {
    const product = { name: 'Nutella', category: 'Vorrat' }
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(200, product)))

    const wrapper = mount(ItemForm)
    await wrapper.find('#barcode').setValue('4008400402222')
    await wrapper.find('#barcode').trigger('keydown.enter')
    await flushPromises()

    expect(wrapper.find<HTMLInputElement>('#item-name').element.value).toBe('Nutella')
    expect(wrapper.find<HTMLSelectElement>('#item-category').element.value).toBe('Vorrat')
  })
})
