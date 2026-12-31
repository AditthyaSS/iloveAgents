## Summary

Fixes #198

**Problem:** Workflow state is lost on accidental browser refresh/navigation.

**Solution:** Added localStorage-based autosave for Workflow Builder.

## Changes

1. **New hook** `useWorkflowBuilder` in `src/lib/useWorkflowBuilder.js`:
   - Manages draft state (title, description, agents) in localStorage
   - Provides `updateTitle`, `updateDescription`, `updateAgents`, `clear` functions
   - Cross-component sync via listener pattern

2. **Updated `WorkflowBuilder.jsx`**:
   - Loads draft on mount (if no fork/preselected agents)
   - Autosaves on every change (title, description, agents)
   - Shows recovery banner when unsaved draft exists on return
   - "Discard" button clears draft, "Keep" dismisses banner
   - Clears draft after successful save

## Validation

- `npm run build` ✅
- `npm test` (163 tests passed) ✅
