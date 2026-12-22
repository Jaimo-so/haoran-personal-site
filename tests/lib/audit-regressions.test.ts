import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const read = (path: string) => readFileSync(path, 'utf8')

describe('deployment schema', () => {
  it('guards all schema creation and seed inserts against duplicates', () => {
    const sql = read('db/schema.sql')
    expect(sql.match(/CREATE\s+(?:VIRTUAL\s+TABLE|TABLE|INDEX|TRIGGER)\s+(?!IF\s+NOT\s+EXISTS)/gi)).toBeNull()
    expect(sql.match(/INSERT\s+INTO\s+(?:ai_actions|ai_post_generators|managed_tools|categories)\b/gi)).toBeNull()
  })

  it('requires explicit initialization during deployment', () => {
    expect(read('scripts/cf-deploy.sh')).toMatch(/if \[\[ "\$\{1:-\}" == "--init" \]\]; then[\s\S]*db\/schema\.sql/)
  })
})
