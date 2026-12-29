# Domain Docs

How the engineering skills sho
uld consume this repo's domain documentation 
when exploring the codebase.

## Before explo
ring, read these

- **`GLOSSARY.md`** at the 
repo root, or
- **`GLOSSARY-MAP.md`** at the 
repo root if it exists: it points at one `GLO
SSARY.md` per context. Read each one relevant
 to the topic.
- **`docs/adr/`**: read ADRs t
hat touch the area you're about to work in. I
n multi-context repos, also check `src/<conte
xt>/docs/adr/` for context-scoped decisions.


If any of these files don't exist, **proceed
 silently**. Don't flag their absence; don't 
suggest creating them upfront. The `/domain-m
odeling` skill (reached via `/grill-with-docs
` and `/improve-codebase-architecture`) creat
es them lazily when terms or decisions actual
ly get resolved.

## File structure

Single-c
ontext repo (most repos):

```
/
├── GL
OSSARY.md
├── docs/adr/
│   ├──
 0001-event-sourced-orders.md
│   └──
 0002-postgres-for-write-model.md
└── s
rc/
```

Multi-context repo (presence of `GLO
SSARY-MAP.md` at the root):

```
/
├── 
GLOSSARY-MAP.md
├── docs/adr/          
                ← system-wide decisions
└
── src/
    ├── ordering/
    │  
 ├── GLOSSARY.md
    │   └── do
cs/adr/                  ← context-specific
 decisions
    └── billing/
        ├
── GLOSSARY.md
        └── docs/adr
/
```

## Use the glossary's vocabulary

When
 your output names a domain concept (in an is
sue title, a refactor proposal, a hypothesis,
 a test name), use the term as defined in `GL
OSSARY.md`. Don't drift to synonyms the gloss
ary explicitly avoids.

If the concept you ne
ed isn't in the glossary yet, that's a signal
: either you're inventing language the projec
t doesn't use (reconsider) or there's a real 
gap (note it for `/domain-modeling`).

## Fla
g ADR conflicts

If your output contradicts a
n existing ADR, surface it explicitly rather 
than silently overriding:

> _Contradicts ADR
-0007 (event-sourced orders), but worth reope
ning because…_


