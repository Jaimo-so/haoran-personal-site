import { expect, it, vi } from 'vitest'
vi.mock('@/lib/cloudflare', () => ({ getAppCloudflareEnv: async () => null }))
vi.mock('@/lib/site-config', () => ({ getSiteUrl: () => 'https://example.com' }))
it('includes the about page even when the database is unavailable', async () => {
  const { default: sitemap } = await import('@/app/sitemap')
  expect((await sitemap()).map(entry => entry.url)).toContain('https://example.com/about')
})
