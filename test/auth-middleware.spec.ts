import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport } from '@nuxt/test-utils/runtime'
import { createPinia, setActivePinia } from 'pinia'
import middleware from '~/middleware/auth.global'
import { ApiError, api } from '~/lib/api'

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn((path: string) => path) }))
mockNuxtImport('navigateTo', () => navigate)

const run = (path: string) => (middleware as any)({ path }, { path: '/' })
const signedIn = () => { document.cookie = 'archive_access_token=token; path=/' }

describe('auth middleware', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.restoreAllMocks()
    navigate.mockClear()
    document.cookie = 'archive_access_token=; Max-Age=0; path=/'
    document.cookie = 'archive_refresh_token=; Max-Age=0; path=/'
  })

  it('sends a visitor without a session to sign in', async () => {
    await run('/trash')
    expect(navigate).toHaveBeenCalledWith('/signin')
  })

  it('lets a visitor without a session open sign up', async () => {
    await run('/signup')
    expect(navigate).not.toHaveBeenCalled()
  })

  it('sends a signed-in user away from sign in', async () => {
    signedIn()
    vi.spyOn(api.auth, 'me').mockResolvedValue({ id: 'u1', email: 'a@example.com' } as never)
    await run('/signin')
    expect(navigate).toHaveBeenCalledWith('/')
  })

  it('sends an expired session to sign in', async () => {
    signedIn()
    vi.spyOn(api.auth, 'me').mockRejectedValue(new ApiError(401, null))
    await run('/')
    expect(navigate).toHaveBeenCalledWith('/signin')
  })
})
