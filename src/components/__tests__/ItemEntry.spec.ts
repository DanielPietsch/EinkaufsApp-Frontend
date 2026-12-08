import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ItemEntry from '../ItemEntry.vue'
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
    await wrapper.find('button').trigger('click')
    expect(wrapper.emitted('delete')).toEqual([[milch]])
    expect(wrapper.emitted('toggle')).toBeUndefined()
  })
  it('beschriftet Checkbox und Button für Screenreader', () => {
    const wrapper = mount(ItemEntry, { props: { item: milch } })
    expect(wrapper.find('input[type="checkbox"]').attributes('aria-label')).toBe('Milch erledigt')
    expect(wrapper.find('button').attributes('aria-label')).toBe('Milch löschen')
  })
})
