import { describe, it, expect } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import ItemEntry from '../ItemEntry.vue'
import ItemEditForm from '../ItemEditForm.vue'

const milch = { id: 1, name: 'Milch', quantity: 2, category: 'Milchprodukte', done: false }

describe('ItemEntry', () => {
  it('meldet toggle, wenn die Checkbox angeklickt wird', async () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })
    await wrapper.find('input[type="checkbox"]').trigger('change')

    expect(wrapper.emitted('toggle')).toEqual([[milch]])
    expect(wrapper.emitted('delete')).toBeUndefined()
  })

  it('meldet delete, wenn der Löschen-Button angeklickt wird', async () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })
    await wrapper.find('button[aria-label="Milch löschen"]').trigger('click')

    expect(wrapper.emitted('delete')).toEqual([[milch]])
    expect(wrapper.emitted('toggle')).toBeUndefined()
  })

  it('beschriftet Checkbox und Buttons für Screenreader', () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })

    expect(wrapper.find('input[type="checkbox"]').attributes('aria-label')).toBe('Milch erledigt')
    expect(wrapper.find('button[aria-label="Milch bearbeiten"]').exists()).toBe(true)
    expect(wrapper.find('button[aria-label="Milch löschen"]').exists()).toBe(true)
  })

  it('zeigt nach Klick auf Bearbeiten das Formular statt der Zeile', async () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })
    await wrapper.find('button[aria-label="Milch bearbeiten"]').trigger('click')

    expect(wrapper.find('.item-row').exists()).toBe(false)
    expect(wrapper.find<HTMLInputElement>('#edit-name-1').element.value).toBe('Milch')
  })

  it('schließt das Formular bei Abbrechen und setzt den Fokus zurück auf Bearbeiten', async () => {
    // attachTo: Fokus gibt es nur, wenn die Komponente wirklich im Dokument hängt
    const wrapper = mount(ItemEntry, { props: { item: milch }, attachTo: document.body })
    await wrapper.find('button[aria-label="Milch bearbeiten"]').trigger('click')
    await wrapper.find('.edit-form button[type="button"]').trigger('click')
    await flushPromises()

    expect(wrapper.find('.item-row').exists()).toBe(true)
    expect(wrapper.emitted('update')).toBeUndefined()
    expect(document.activeElement).toBe(
      wrapper.find('button[aria-label="Milch bearbeiten"]').element,
    )

    wrapper.unmount()
  })

  it('meldet update mit dem gespeicherten Item und schließt das Formular', async () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })
    await wrapper.find('button[aria-label="Milch bearbeiten"]').trigger('click')

    // Das Speichern selbst testet ItemEditForm.spec.ts, hier zählt nur, was danach passiert
    const saved = { ...milch, name: 'Hafermilch' }
    wrapper.findComponent(ItemEditForm).vm.$emit('saved', saved)
    await flushPromises()

    expect(wrapper.emitted('update')).toEqual([[saved]])
    expect(wrapper.find('.item-row').exists()).toBe(true)
  })
})
