---
layout: home
title: State-based tool gating for AI agents
description: Open-source TypeScript state machine for Vercel AI SDK 7 tool gating with prepareStep, activeTools and tool-call budgets.

hero:
  name: reactive-fsm
  text: State-scoped tool availability for TypeScript AI agents
  tagline: Decide which tools an LLM can see in each conversation state, with a small state machine and a tool-call budget evaluated between steps.
  actions:
    - theme: brand
      text: Get started
      link: /guide/tool-gating
    - theme: alt
      text: GitHub
      link: https://github.com/roddcode/reactive-fsm

features:
  - title: State-scoped tools
    details: config.tools is the authority. A tool is only advertised if the state, its registry gates and its condition allow it.
  - title: Tool budget
    details: Count consecutive tool calls between steps, with a fallback state and an onLoop callback. It is an admission budget, not a per-call lock.
  - title: AI SDK 7 adapter
    details: A maintained adapter using prepareStep and activeTools with a stable ToolSet. No mutation of the tool object.
  - title: Zero runtime dependencies
    details: The core is small and ESM-only. AI SDK 7 is only needed if you use the Vercel adapter.
---

## Install

```bash
npm install reactive-fsm
```

Core requires Node 20+; AI SDK 7 requires Node 22+.

## Minimal example

```ts
import { createFSM } from 'reactive-fsm'

const fsm = createFSM({
  initialState: 'IDENTITY',
  states: ['IDENTITY', 'BOOKING'] as const,
  tools: {
    IDENTITY: ['validate_dni'],
    BOOKING: ['check_availability'],
  },
  loopShield: { enabled: true, maxConsecutiveTools: 3 },
})

fsm.transitionTo('BOOKING')
fsm.allowedTools // ['check_availability']
```

## Verify the behavior

The maintained AI SDK 7 adapter is contract-tested with both `generateText` and `streamText`, using a mock model without API credentials. Read the [streaming regression](https://github.com/roddcode/reactive-fsm/blob/v2.0.4/tests/vercel-stream-text.test.ts) or the [runnable native comparison](https://github.com/roddcode/reactive-fsm/tree/v2.0.4/examples).

Tool gating controls advertised capabilities; it is not execution authorization or a hard per-call limit.

## Where to go next

- [Tool gating with AI SDK 7](/guide/tool-gating)
- [Tool-call budgets](/guide/tool-budget)
- [Native AI SDK vs reactive-fsm](/guide/native-comparison)
- [Contracts and limitations](/guide/limitations)
- [FAQ](/faq)
