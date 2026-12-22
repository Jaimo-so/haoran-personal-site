import { describe, expect, it, vi } from 'vitest'
import { parseManagedToolInput } from '@/lib/managed-tools'

describe('parseManagedToolInput', () => {
  it('normalizes a complete tool payload', () => {
    expect(parseManagedToolInput({
      name: '  网页剪藏  ',
      category: ' Chrome 扩展 ',
      description: ' 保存网页正文 ',
      link_url: 'https://github.com/example/clipper',
      icon: 'globe',
      is_visible: true,
    })).toEqual({
      name: '网页剪藏',
      category: 'Chrome 扩展',
      description: '保存网页正文',
      link_url: 'https://github.com/example/clipper',
      icon: 'globe',
      is_visible: 1,
    })
  })

  it('accepts a visibility-only partial update', () => {
    expect(parseManagedToolInput({ is_visible: 0 }, true)).toEqual({ is_visible: 0 })
  })

  it('rejects non-web links', () => {
    expect(() => parseManagedToolInput({
      name: '危险链接',
      category: '测试',
      description: '',
      link_url: 'javascript:alert(1)',
      icon: 'code',
      is_visible: 1,
    })).toThrow('工具链接必须以 http:// 或 https:// 开头')
  })

  it('rejects unknown icons', () => {
    expect(() => parseManagedToolInput({
      name: '测试工具',
      category: '测试',
      description: '',
      link_url: 'https://github.com/example/tool',
      icon: 'unknown',
      is_visible: 1,
    })).toThrow('请选择有效的工具图标')
  })
})

it('initializes each database independently and batches reorder updates', async () => {
  const { ensureManagedToolsInfrastructure, reorderManagedTools } = await import('@/lib/managed-tools')
  const makeDb = () => {
    const statement = { first: vi.fn().mockResolvedValue(null), bind: vi.fn() }
    statement.bind.mockReturnValue(statement)
    return { prepare: vi.fn(() => statement), batch: vi.fn(async (_statements: unknown[]) => []) }
  }
  const first = makeDb()
  const second = makeDb()
  await Promise.all([ensureManagedToolsInfrastructure(first as unknown as D1Database), ensureManagedToolsInfrastructure(first as unknown as D1Database)])
  await ensureManagedToolsInfrastructure(second as unknown as D1Database)
  expect(first.batch).toHaveBeenCalledTimes(1)
  expect(second.batch).toHaveBeenCalledTimes(1)
  await reorderManagedTools(first as unknown as D1Database, [2, 1])
  expect(first.batch).toHaveBeenCalledTimes(2)
  expect(first.batch.mock.calls[1][0]).toHaveLength(2)
})
