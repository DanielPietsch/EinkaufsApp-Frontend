import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import FilterBar from '../FilterBar.vue'

// Startwerte wie in App.vue: leere Suche, nichts ausgeblendet
const props = { search: '', hideDone: false }

describe('FilterBar', () => {
  it('meldet den Suchtext per v-model', async () => {
    const wrapper = mount(FilterBar, { props })
    await wrapper.find('#filter-search').setValue('Milch')

    expect(wrapper.emitted('update:search')).toEqual([['Milch']])
  })

  it('meldet den Haken für erledigte Artikel per v-model', async () => {
    const wrapper = mount(FilterBar, { props })
    await wrapper.find('#filter-hide-done').setValue(true)

    expect(wrapper.emitted('update:hideDone')).toEqual([[true]])
  })

  it('beschriftet beide Felder für Screenreader', () => {
    const wrapper = mount(FilterBar, { props })

    expect(wrapper.find('label[for="filter-search"]').text()).toBe('Suchen')
    expect(wrapper.find('label.hide-done').text()).toBe('Erledigte ausblenden')
  })
})
