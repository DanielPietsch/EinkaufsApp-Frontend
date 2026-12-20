import { describe, it, expect, vi, afterEach } from 'vitest'

import { logout, setUser } from '../auth'
describe('auth', () => {
  afterEach(() => {
    logout()
  })

  it('kennt das Konto nach dem Neuladen noch, aber nicht nach dem Abmelden', async () => {
    const lina = { username: 'lina', token: 'abc' }
    setUser(lina)

    // Wie beim Neuladen der Seite: auth.ts läuft noch einmal von vorn
    vi.resetModules()
    const afterReload = await import('../auth')
    expect(afterReload.user.value).toEqual(lina)

    logout()
    vi.resetModules()
    const afterLogout = await import('../auth')
    expect(afterLogout.user.value).toBeNull()
  })
})
