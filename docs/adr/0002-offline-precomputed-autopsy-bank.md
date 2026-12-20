---
status: accepted
---

# Precomputed Static Autopsy Bank With Optional Bring-Your-Own-Key Live Mode

We precompute and curate the structured option autopsies, Transfer Layer tags, and Reskin Transfer Drills offline from local CET-4/6 papers into static JSON bundles, reserving live LLM calls for an optional bring-your-own-key (BYOK) custom-question mode. This keeps the web app zero-cost, instant-loading, and free of API setup friction for friends while ensuring every core training passage is quality-checked before shipping.

## Considered Options

- **Offline Precomputed Bank + Optional BYOK (chosen)**: Instant UX, zero recurring server or API cost, curated accuracy on core drills, and trivial static hosting.
- **Always-Live LLM Backend (rejected)**: Adds 5–10s latency per passage, ongoing API bills, and backend hosting overhead for a static exam corpus.
