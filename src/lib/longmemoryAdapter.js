/**
 * Optional LongMemory memory provider adapter.
 *
 * LongMemory is an opt-in dependency: it is loaded lazily with
 * `await import('longmemory')` only when `enabled: true` is passed to
 * `createLongMemoryProvider`. By default the provider is disabled and every
 * operation resolves to `null`, leaving the existing application path
 * untouched.
 *
 * Runtime requirements:
 * - Node.js >= 20
 * - npm package `longmemory@^2.1.6` (installed as an optional dependency)
 * - Supported memory operations: ingest, recall, close
 *
 * Minimal setup:
 *   const provider = createLongMemoryProvider({ enabled: true })
 *   await provider.ingest({ user_id: 'alice', text: 'I prefer TypeScript' })
 *   const result = await provider.recall({ text: 'What language?', mode: 'strict' })
 *   await provider.close()
 *
 * Persistent setup:
 *   const provider = createLongMemoryProvider({
 *     enabled: true,
 *     store: 'sqlite',
 *     db_path: './longmemory.db',
 *     tenant_id: 'acme',
 *     user_id: 'alice',
 *   })
 */

const LONG_MEMORY_OPTION_KEYS = ['store', 'db_path', 'tenant_id', 'user_id']

function buildLongMemoryOptions(options = {}) {
  const config = {}
  for (const key of LONG_MEMORY_OPTION_KEYS) {
    if (options[key] !== undefined) {
      config[key] = options[key]
    }
  }
  return config
}

/**
 * Create an opt-in LongMemory provider.
 *
 * @param {Object} [options]
 * @param {boolean} [options.enabled=false] Opt in to loading the longmemory package.
 * @param {'sqlite'} [options.store] Optional persistent store type.
 * @param {string} [options.db_path] Optional SQLite database path.
 * @param {string} [options.tenant_id] Optional tenant identifier.
 * @param {string} [options.user_id] Optional default user identifier.
 * @returns {Object} Provider with `enabled`, `init`, `ingest`, `recall`, `close`.
 */
export function createLongMemoryProvider(options = {}) {
  const enabled = options.enabled === true
  let memory = null
  let initPromise = null

  async function init() {
    if (!enabled) return null
    if (memory) return memory
    if (!initPromise) {
      initPromise = (async () => {
        const { createMemory } = await import('longmemory')
        const config = buildLongMemoryOptions(options)
        return Object.keys(config).length > 0
          ? createMemory(config)
          : createMemory()
      })()
    }

    try {
      memory = await initPromise
      return memory
    } catch (error) {
      initPromise = null
      throw error
    }
  }

  return {
    name: 'longmemory',
    enabled,

    async init() {
      return init()
    },

    async ingest(payload) {
      if (!enabled) return null
      const client = await init()
      return client.ingest(payload)
    },

    async recall(query) {
      if (!enabled) return null
      const client = await init()
      return client.recall(query)
    },

    async close() {
      if (!enabled || !memory) return
      const client = memory
      memory = null
      initPromise = null
      await client.close()
    },
  }
}
