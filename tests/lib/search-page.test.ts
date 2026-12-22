import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { load } from 'cheerio'
import { expect, it, vi } from 'vitest'

vi.mock('@/lib/cloudflare', () => ({ getAppCloudflareEnv: async () => ({ DB: {} }) }))
vi.mock('@/lib/site', () => ({ getSiteHeaderData: async () => ({ navLinks: [], categories: [{ name: '分类', slug: 'category' }], defaultTheme: 'default' }) }))
vi.mock('@/lib/db', () => ({ searchPosts: async () => [{ slug: 'article', title: '文章', category: '分类', published_at: 1 }] }))
vi.mock('@/components/SiteHeader', () => ({ SiteHeader: () => null }))
vi.mock('@/components/SiteFooter', () => ({ SiteFooter: () => null }))

it('renders independent article and category links', async () => {
  const { default: SearchPage } = await import('@/app/search/page')
  const html = renderToStaticMarkup(await SearchPage({ searchParams: Promise.resolve({ q: '文章' }) }))
  let anchorDepth = 0
  for (const match of html.matchAll(/<\/?a(?:\s[^>]*)?>/g)) {
    if (match[0].startsWith('</')) anchorDepth--
    else { expect(anchorDepth).toBe(0); anchorDepth++ }
  }
  expect(anchorDepth).toBe(0)
  const $ = load(html)
  expect($('a a').length).toBe(0)
  expect($('article a[href="/article"]').length).toBe(1)
  expect($('article a[href="/category/category"]').length).toBe(1)
})
