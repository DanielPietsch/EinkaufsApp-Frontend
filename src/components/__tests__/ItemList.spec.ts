import { describe, it, expect } from 'vitest'

import { mount } from '@vue/test-utils'
import ItemList from '../ItemList.vue'

const items = [
  { id: 1, name: 'Milch', quantity: 2, category: 'Milchprodukte', done: false },
  { id: 2, name: 'Brot', quantity: 1, category: 'Backwaren', done: true },
]

describe('ItemList', () => {
  it('rendert für jedes Item einen Eintrag', () => {
    const wrapper = mount(ItemList, { props: { items } })
    expect(wrapper.findAll('.item-row')).toHaveLength(2)
    expect(wrapper.text()).toContain('Milch')
    expect(wrapper.text()).toContain('Brot')
  })

  it('markiert nur erledigte Items als erledigt', () => {
    const wrapper = mount(ItemList, { props: { items } })
    expect(wrapper.findAll('.is-done')).toHaveLength(1)
    expect(wrapper.find('.is-done').text()).toContain('Brot')
  })

  it('zeigt Menge und Kategorie an', () => {
    const wrapper = mount(ItemList, { props: { items } })
    // Backwaren steht in CATEGORIES vor Milchprodukte, deshalb ist Brot die erste Zeile
    const brot = wrapper.find('.item-row')
    expect(brot.find('.item-quantity').text()).toBe('1×')
    expect(brot.find('.item-category').text()).toBe('Backwaren')
  })
  it('gruppiert nach Kategorie in der Reihenfolge von CATEGORIES', () => {
    const kaese = { id: 3, name: 'Käse', quantity: 1, category: 'Milchprodukte', done: false }
    const wrapper = mount(ItemList, { props: { items: [...items, kaese] } })
    const groups = wrapper.findAll('.category-group')

    expect(groups.map((group) => group.find('h2').text())).toEqual(['Backwaren', 'Milchprodukte'])
    expect(groups.map((group) => group.findAll('.item-name').map((name) => name.text()))).toEqual([
      ['Brot'],
      ['Milch', 'Käse'],
    ])
  })

  it('hängt Kategorien, die nicht in CATEGORIES stehen, hinten an', () => {
    const batterien = { id: 4, name: 'Batterien', quantity: 4, category: 'Elektro', done: false }
    const wrapper = mount(ItemList, { props: { items: [batterien, ...items] } })

    expect(wrapper.findAll('h2').map((title) => title.text())).toEqual([
      'Backwaren',
      'Milchprodukte',
      'Elektro',
    ])
  })
})
