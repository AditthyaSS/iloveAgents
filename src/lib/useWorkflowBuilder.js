import { useState, useCallback, useEffect } from 'react'

const STORAGE_KEY = 'ila_workflow_builder_draft'

/**
 * Load draft workflow from localStorage
 * Returns null if no valid draft exists
 */
function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    // Validate draft structure
    if (!parsed || typeof parsed !== 'object') return null
    if (!Array.isArray(parsed.agents)) return null
    return {
      title: parsed.title || '',
      description: parsed.description || '',
      agents: parsed.agents,
      updatedAt: parsed.updatedAt || Date.now(),
    }
  } catch {
    return null
  }
}

/**
 * Save draft workflow to localStorage
 * @param {{ title: string, description: string, agents: string[] }} draft
 * @returns {boolean} success
 */
function saveDraft(draft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      title: draft.title || '',
      description: draft.description || '',
      agents: draft.agents || [],
      updatedAt: Date.now(),
    }))
    return true
  } catch {
    return false
  }
}

/**
 * Clear draft from localStorage
 */
function clearDraft() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return true
  } catch {
    return false
  }
}

// Global listeners for cross-component sync
const listeners = new Set()
function notify() {
  listeners.forEach((fn) => fn())
}

/**
 * Hook to manage workflow builder draft state, persisted in localStorage.
 * Provides autosave functionality to prevent data loss on accidental refresh/navigation.
 */
export function useWorkflowBuilder() {
  const [draft, setDraft] = useState(loadDraft)

  // Subscribe to cross-component updates
  useEffect(() => {
    const sync = () => setDraft(loadDraft())
    listeners.add(sync)
    return () => listeners.delete(sync)
  }, [])

  const updateTitle = useCallback((title) => {
    const next = loadDraft() || { title: '', description: '', agents: [] }
    next.title = title
    const saved = saveDraft(next)
    if (!saved) return
    setDraft(next)
    notify()
  }, [])

  const updateDescription = useCallback((description) => {
    const next = loadDraft() || { title: '', description: '', agents: [] }
    next.description = description
    const saved = saveDraft(next)
    if (!saved) return
    setDraft(next)
    notify()
  }, [])

  const updateAgents = useCallback((agents) => {
    const next = loadDraft() || { title: '', description: '', agents: [] }
    next.agents = agents
    const saved = saveDraft(next)
    if (!saved) return
    setDraft(next)
    notify()
  }, [])

  const clear = useCallback(() => {
    const saved = clearDraft()
    if (!saved) return
    setDraft(null)
    notify()
  }, [])

  const hasDraft = !!draft && (draft.title || draft.description || (draft.agents && draft.agents.length > 0))

  return {
    draft,
    hasDraft,
    updateTitle,
    updateDescription,
    updateAgents,
    clear,
  }
}