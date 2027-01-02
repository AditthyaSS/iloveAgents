// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { createLongMemoryProvider } from './longmemoryAdapter'

describe('LongMemory provider adapter', () => {
  it('is disabled by default and performs no memory operations', async () => {
    const provider = createLongMemoryProvider()

    expect(provider.enabled).toBe(false)
    expect(await provider.init()).toBeNull()
    expect(
      await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' })
    ).toBeNull()
    expect(
      await provider.recall({ text: 'What language?', mode: 'strict' })
    ).toBeNull()
    await expect(provider.close()).resolves.toBeUndefined()
  })

  it('ingests and recalls through the installed longmemory package when enabled', async () => {
    const provider = createLongMemoryProvider({ enabled: true })

    try {
      await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' })
      const result = await provider.recall({
        text: 'What language?',
        mode: 'strict',
      })

      expect(result).toBeDefined()
      expect(result).not.toBeNull()
    } finally {
      await provider.close()
    }
  })
})
