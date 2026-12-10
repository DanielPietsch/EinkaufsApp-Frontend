import { describe, it, expect, vi, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import ItemEditForm from '../ItemEditForm.vue'

// Baut eine Antwort, wie fetch sie liefern würde (nur die Teile, die api.ts benutzt)
function fakeResponse(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as Response
}

// Ein erledigter Artikel: Er muss auch nach dem Bearbeiten erledigt bleiben
const milch = { id: 1, name: 'Milch', quantity: 2, category: 'Milchprodukte', done: true }

describe('ItemEditForm', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('füllt die Felder mit dem Artikel und setzt den Fokus ins Namensfeld', () => {
    // attachTo: Fokus gibt es nur, wenn die Komponente wirklich im Dokument hängt
    const wrapper = mount(ItemEditForm, { props: { item: milch }, attachTo: document.body })
    const nameInput = wrapper.find<HTMLInputElement>('#edit-name-1')

    expect(nameInput.element.value).toBe('Milch')
    expect(wrapper.find<HTMLInputElement>('#edit-quantity-1').element.value).toBe('2')
    expect(wrapper.find<HTMLSelectElement>('#edit-category-1').element.value).toBe('Milchprodukte')
    expect(document.activeElement).toBe(nameInput.element)

    wrapper.unmount()
  })

  it('speichert die Änderungen per PUT und meldet das gespeicherte Item', async () => {
    const saved = { ...milch, name: 'Hafermilch', quantity: 3, category: 'Getränke' }
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(200, saved))
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemEditForm, { props: { item: milch } })
    await wrapper.find('#edit-name-1').setValue('  Hafermilch ')
    await wrapper.find('#edit-quantity-1').setValue(3)
    await wrapper.find('#edit-category-1').setValue('Getränke')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/items\/1$/),
      expect.objectContaining({ method: 'PUT', body: JSON.stringify(saved) }),
    )
    expect(wrapper.emitted('saved')).toEqual([[saved]])
  })

  it('speichert bei leerem Namen nicht und zeigt einen Hinweis', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemEditForm, { props: { item: milch } })
    await wrapper.find('#edit-name-1').setValue('   ')
    await wrapper.find('form').trigger('submit')

    expect(fetchMock).not.toHaveBeenCalled()
    expect(wrapper.find('[role="alert"]').text()).toContain('Namen')
  })

  it('bleibt offen und behält die Eingaben, wenn das Backend ablehnt', async () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockResolvedValue(fakeResponse(400)))

    const wrapper = mount(ItemEditForm, { props: { item: milch } })
    await wrapper.find('#edit-name-1').setValue('Hafermilch')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('[role="alert"]').text()).toContain('Speichern fehlgeschlagen')
    expect(wrapper.find<HTMLInputElement>('#edit-name-1').element.value).toBe('Hafermilch')
    expect(wrapper.emitted('saved')).toBeUndefined()
  })

  it('bricht mit Abbrechen und mit Escape ab, ohne zu speichern', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    vi.stubGlobal('fetch', fetchMock)

    const wrapper = mount(ItemEditForm, { props: { item: milch } })
    await wrapper.find('button[type="button"]').trigger('click')
    await wrapper.find('#edit-name-1').trigger('keydown', { key: 'Escape' })

    expect(wrapper.emitted('cancel')).toHaveLength(2)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
