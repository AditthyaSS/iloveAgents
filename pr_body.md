## Summary

Fixes #702

For agents with a fixed provider (not 'any'), the **Try Different Model** panel was showing a provider selector with all providers (OpenAI, Anthropic, Gemini, OpenRouter), even though the actual run uses the agent's fixed provider.

## Changes

The **Try Different Model** panel now conditionally renders:

- **For `provider === "any"` agents** (original behavior): Shows provider selector + model selector
- **For fixed-provider agents**: Shows a lock icon + "Fixed provider: X" label + model selector with only that provider's models

## Validation

- `npm run build` ✅
- `npm test` (163 tests passed) ✅