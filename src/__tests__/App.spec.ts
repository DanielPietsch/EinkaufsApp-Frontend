import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import App from '../App.vue'
import { logout, setUser, user } from '../auth'

// Baut eine Antwort, wie fetch sie liefern würde (nur die Teile, die api.ts benutzt)
function fakeResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}
// Spielt das Backend: GET liefert zwei Artikel, POST speichert mit id 3,
// PUT und DELETE antworten mit changeStatus.
// PUT schickt wie das echte Backend das gespeicherte Item zurück.
function mockBackend(changeStatus: number) {
  const fetchMock = vi.fn<typeof fetch>((_url, options) => {
    if (options?.method === 'POST') {
      return Promise.resolve(fakeResponse(201, { id: 3, ...JSON.parse(String(options.body)) }))
    }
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
  // Alle Tests starten angemeldet
  beforeEach(() => {
    setUser({ username: 'lina', token: 'abc' })
  })

  afterEach(() => {
    logout()
    vi.unstubAllGlobals()
  })

  it('zeigt ohne Anmeldung nur das Formular und lädt keine Artikel', async () => {
    logout()
    const fetchMock = mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    expect(wrapper.find('.login-form').exists()).toBe(true)
    expect(wrapper.find('.item-form').exists()).toBe(false)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('lädt die Artikel mit dem Token und entfernt sie beim Abmelden', async () => {
    const fetchMock = mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/items$/),
      expect.objectContaining({ headers: { Authorization: 'Bearer abc' } }),
    )
    expect(wrapper.find('.account').text()).toContain('lina')
    expect(wrapper.findAll('.item-row')).toHaveLength(2)

    await wrapper.find('.account button').trigger('click')
    expect(wrapper.find('.item-row').exists()).toBe(false)
    expect(wrapper.find('.login-form').exists()).toBe(true)
  })

  it('geht zurück zur Anmeldung, wenn das Token abgelaufen ist', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(401)))
    const wrapper = mount(App)
    await flushPromises()

    expect(user.value).toBeNull()
    expect(wrapper.find('.login-form').exists()).toBe(true)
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

    // Die Liste ist nach Kategorie gruppiert, Backwaren steht vor Milchprodukte
    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Brot', 'Milch'])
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
    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Brot', 'Hafermilch'])
    const amounts = wrapper.findAll('.item-quantity').map((amount) => amount.text())
    expect(amounts).toEqual(['1×', '3×'])
  })

  it('zeigt einen neuen Artikel in seiner Kategorie und zählt ihn mit', async () => {
    mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('#item-name').setValue('Käse')
    await wrapper.find('#item-category').setValue('Milchprodukte')
    await wrapper.find('.item-form').trigger('submit')
    await flushPromises()

    const groups = wrapper.findAll('.category-group')
    expect(groups.map((group) => group.findAll('.item-name').map((name) => name.text()))).toEqual([
      ['Brot'],
      ['Milch', 'Käse'],
    ])
    expect(wrapper.find('.counter').text()).toBe('0 von 3 erledigt')
  })

  it('zeigt nur Artikel, deren Name den Suchtext enthält', async () => {
    mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    // Groß- und Kleinschreibung spielt keine Rolle
    await wrapper.find('#filter-search').setValue('MIL')
    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Milch'])
  })

  it('blendet erledigte Artikel aus und zählt sie trotzdem mit', async () => {
    mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()
    expect(wrapper.find('.counter').text()).toBe('0 von 2 erledigt')

    await wrapper.find('input[aria-label="Milch erledigt"]').setValue(true)
    await flushPromises()
    await wrapper.find('#filter-hide-done').setValue(true)

    expect(wrapper.findAll('.item-name').map((name) => name.text())).toEqual(['Brot'])
    expect(wrapper.find('.counter').text()).toBe('1 von 2 erledigt')
  })

  it('meldet, wenn kein Artikel zur Suche passt', async () => {
    mockBackend(200)
    const wrapper = mount(App)
    await flushPromises()

    await wrapper.find('#filter-search').setValue('Käse')

    expect(wrapper.find('.item-row').exists()).toBe(false)
    expect(wrapper.find('.hint').text()).toBe('Keine passenden Artikel.')
  })
  it('zeigt beim Laden nur einen Hinweis', () => {
    // Antwortet nie, wie ein Backend, das noch aufwacht
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockReturnValue(new Promise(() => {})))
    const wrapper = mount(App)

    expect(wrapper.find('[role="status"]').text()).toContain('Lade Einkaufsliste')
    expect(wrapper.find('.item-form').exists()).toBe(false)
  })

  it('meldet, wenn die Liste nicht geladen werden kann', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(503)))
    const wrapper = mount(App)
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('nicht geladen')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })

  it('zeigt bei einer leeren Liste einen Hinweis und das Formular', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(200, [])))
    const wrapper = mount(App)
    await flushPromises()

    expect(wrapper.find('.hint').text()).toContain('Noch keine Artikel')
    expect(wrapper.find('.item-form').exists()).toBe(true)
  })
})
