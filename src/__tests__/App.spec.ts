import { describe, it, expect, vi, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import App from '../App.vue'

// Baut eine Antwort, wie fetch sie liefern würde (nur die Teile, die api.ts benutzt)
function fakeResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}

// Spielt das Backend: GET liefert zwei Artikel, PUT und DELETE antworten mit changeStatus.
// PUT schickt wie das echte Backend das gespeicherte Item zurück.
function mockBackend(changeStatus: number) {
  const fetchMock = vi.fn<typeof fetch>((_url, options) => {
    if (options?.method === 'PUT') {
      return Promise.resolve(fakeResponse(changeStatus, JSON.parse(String(options.body))))
    }
    if (options?.method === 'DELETE') {
      return Promise.resolve(fakeResponse(changeStatus))
    }
    return Promise.resolve(
      fakeResponse(200, [
        { id: 1, name: 'Milch', quantity: 2, category: 'Milchprodukte', done: false },
        { id: 2, name: 'Brot', quantity: 1, category: 'Backwaren', done: false },
      ]),
    )
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('speichert das Abhaken per PUT und streicht den Artikel durch', async () => {
    const fetchMock = mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('input[aria-label="Milch erledigt"]').setValue(true)
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/items\/1$/),
      expect.objectContaining({ method: 'PUT', body: expect.stringContaining('"done":true') }),
    )
    expect(wrapper.find('.is-done').text()).toContain('Milch')
  })

  it('nimmt den Haken zurück, wenn das Speichern fehlschlägt', async () => {
    mockBackend(500)
    const wrapper = mount(App)
    await flushPromises()

    const checkbox = wrapper.find<HTMLInputElement>('input[aria-label="Milch erledigt"]')
    await checkbox.setValue(true)
    await flushPromises()

    expect(checkbox.element.checked).toBe(false)
    expect(wrapper.find('.is-done').exists()).toBe(false)
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht gespeichert')
  })

  it('löscht einen Artikel per DELETE und entfernt ihn aus der Liste', async () => {
    const fetchMock = mockBackend(204)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('button[aria-label="Milch löschen"]').trigger('click')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/items\/1$/),
      expect.objectContaining({ method: 'DELETE' }),
    )
    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Brot'])
  })

  it('behält den Artikel, wenn das Löschen fehlschlägt', async () => {
    mockBackend(404)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('button[aria-label="Milch löschen"]').trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Milch', 'Brot'])
    expect(wrapper.find('[role="alert"]').text()).toContain('nicht gelöscht')
  })

  it('bearbeitet einen Artikel und zeigt die neuen Werte in der Liste', async () => {
    const fetchMock = mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('button[aria-label="Milch bearbeiten"]').trigger('click')
    await wrapper.find('#edit-name-1').setValue('Hafermilch')
    await wrapper.find('#edit-quantity-1').setValue(3)
    await wrapper.find('.edit-form').trigger('submit')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/items\/1$/),
      expect.objectContaining({
        method: 'PUT',
        body: expect.stringContaining('"name":"Hafermilch"'),
      }),
    )
    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Hafermilch', 'Brot'])
    expect(wrapper.find('.item-quantity').text()).toBe('3×')
  })
})
