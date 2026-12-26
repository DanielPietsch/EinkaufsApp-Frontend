import { describe, it, expect, vi, afterEach } from 'vitest'

import { mount, flushPromises } from '@vue/test-utils'
import LoginForm from '../LoginForm.vue'
import { logout, user } from '../../auth'

// Spielt das Backend: antwortet auf Registrierung und Login mit dem gewünschten Status
function mockBackend(status: number) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve({ username: 'lina', token: 'abc' }),
  } as Response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// Füllt das Formular aus und schickt es ab, auf Wunsch als neues Konto
async function fillAndSubmit(newAccount = false) {
  const wrapper = mount(LoginForm)
  if (newAccount) {
    await wrapper.find('.switch').trigger('click')
  }
  await wrapper.find('#login-username').setValue('lina')
  await wrapper.find('#login-password').setValue('einkaufen123')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  return wrapper
}

describe('LoginForm', () => {
  afterEach(() => {
    logout()
    vi.unstubAllGlobals()
  })

  // Läuft einmal pro Zeile: anmelden und neues Konto anlegen
  it.each([
    { newAccount: false, path: /\/login$/, status: 200 },
    { newAccount: true, path: /\/register$/, status: 201 },
  ])('schickt Name und Passwort an $path', async ({ newAccount, path, status }) => {
    const fetchMock = mockBackend(status)
    await fillAndSubmit(newAccount)

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(path),
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'lina', password: 'einkaufen123' }),
      }),
    )
    expect(user.value).toEqual({ username: 'lina', token: 'abc' })
  })

  it.each([
    { status: 400, text: '8 bis 72 Zeichen' },
    { status: 401, text: 'falsch' },
    { status: 409, text: 'vergeben' },
    { status: 503, text: 'antwortet nicht' },
  ])('erklärt den Status $status', async ({ status, text }) => {
    mockBackend(status)
    const wrapper = await fillAndSubmit()

    expect(wrapper.find('[role="alert"]').text()).toContain(text)
    expect(user.value).toBeNull()
  })

  it('nimmt die alte Meldung beim Umschalten weg', async () => {
    mockBackend(401)
    const wrapper = await fillAndSubmit()
    await wrapper.find('.switch').trigger('click')

    expect(wrapper.find('h2').text()).toBe('Konto anlegen')
    expect(wrapper.find('[role="alert"]').exists()).toBe(false)
  })

  it('zeigt beim Warten einen Hinweis und lässt kein zweites Abschicken zu', async () => {
    // Antwortet nie, wie ein Backend, das noch aufwacht
    vi.stubGlobal('fetch', vi.fn<typeof fetch>().mockReturnValue(new Promise(() => {})))
    const wrapper = await fillAndSubmit()

    expect(wrapper.find('[role="status"]').text()).toContain('bis zu zwei Minuten')
    expect(wrapper.find<HTMLButtonElement>('button[type="submit"]').element.disabled).toBe(true)
  })
})
