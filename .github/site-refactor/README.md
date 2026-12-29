# Refactor provenance

The modular split is based on the public main source commit:

- Source commit: a0342f015f9fb13bf251d0fa0d08ac389eb6a0c5
- Source index.html blob: fac5ec381d643093da9578bf4fbefaf20b14098c
- Original HTML length: 111,952 characters
- Extracted CSS: one inline style block, moved without semantic rewrite
- Extracted behavior: one inline script block, moved with only data-constant references replaced
- Structured data: NODES, BRANCH_DATA, LAYER_DATA, TWISTS, POISON_GROUPS, INQ_PRESETS, INSURE_LAYERS

The old standalone snapshot remains unchanged. The previous audit receipt is preserved under archive/; the current root receipt stays pending until automation is executed against the candidate commit.
