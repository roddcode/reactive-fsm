import type { FSMPublic, FSMInstance } from '../core/machine.js';
import type { ToolEntry } from '../core/tool-gating.js';
import { createBaseAdapter } from './base.js';

/**
 * Structural subset of the AI SDK `Tool` type. The adapter deliberately does
 * not import `ai`: the core stays dependency-free, while the returned object is
 * assignable to `ToolSet` in AI SDK 7.
 */
export interface VercelTool {
  description?: string;
  inputSchema: any;
  execute?: (...args: any[]) => any;
  [key: string]: any;
}

export type VercelToolSet = Record<string, VercelTool>;

export interface VercelStepInfo {
  toolCalls?: Array<{ toolName: string }>;
}

export interface VercelPrepareStepParams {
  steps: VercelStepInfo[];
  stepNumber: number;
}

export interface VercelPrepareStepResult {
  activeTools?: string[];
  toolChoice?: 'none';
}

export type VercelPrepareStep = (
  params: VercelPrepareStepParams,
) => Promise<VercelPrepareStepResult>;

export interface VercelInjectResult {
  tools: VercelToolSet;
  prepareStep: VercelPrepareStep;
}

export interface VercelAdapter<TContext = any> {
  inject(): VercelInjectResult;
  refreshGate(state: string): void;
}

export function createVercelAdapter<TContext = any>(
  fsm: FSMPublic,
  registry: ToolEntry<TContext>[],
  context: TContext,
): VercelAdapter<TContext> {
  const _fsm = fsm as FSMInstance;
  const base = createBaseAdapter(fsm);

  function activeToolNames(tools: VercelToolSet): string[] {
    const available = new Set(Object.keys(tools));
    const allowed = new Set(_fsm.allowedTools);
    const names = new Set<string>();

    for (const entry of registry) {
      if (!available.has(entry.name)) continue;
      if (!allowed.has(entry.name)) continue;
      if (!entry.gates.includes(_fsm.currentState)) continue;
      if (entry.condition && !entry.condition(context)) continue;
      names.add(entry.name);
    }

    return [...names];
  }

  return {
    inject(): VercelInjectResult {
      let processedSteps = 0;
      let lastRevision = _fsm._getRevision();
      let started = false;
      const definitions: Array<[string, VercelTool]> = [];

      // A tool name must identify exactly one definition in the ToolSet.
      // Otherwise the last build() wins while activeToolNames() can still
      // activate the name through a different entry's gates.
      const names = new Set<string>();
      for (const entry of registry) {
        if (names.has(entry.name)) {
          throw new Error(`Duplicate tool name "${entry.name}" in registry`);
        }
        names.add(entry.name);
      }

      // Build the full ToolSet once per injection. AI SDK 7 exposes only the
      // `activeTools` subset to the model, so the object stays stable while the
      // FSM state changes.
      for (const entry of registry) {
        const built = entry.build(context);
        if (built && typeof built === 'object') {
          definitions.push([entry.name, built as VercelTool]);
        }
      }

      const tools: VercelToolSet = Object.fromEntries(definitions);

      const prepareStep: VercelPrepareStep = async ({ steps }) => {
        // Process each completed step once. A text-only step breaks the
        // consecutive-tool run; a new run (steps reset) starts from zero.
        if (!started || steps.length === 0 || steps.length < processedSteps) {
          started = true;
          processedSteps = 0;
          if (steps.length === 0) lastRevision = _fsm._getRevision();
          _fsm._resetLoopShield();
        }

        if (_fsm._getRevision() !== lastRevision) {
          // A state transition happened during the last completed step. The
          // FSM already reset the budget; do not count calls from the previous
          // state inside the new state's budget.
          processedSteps = steps.length;
          lastRevision = _fsm._getRevision();
          _fsm._resetLoopShield();
        } else {
          for (let i = processedSteps; i < steps.length; i++) {
            const calls = steps[i].toolCalls ?? [];

            if (calls.length === 0) {
              _fsm._resetLoopShield();
              continue;
            }

            const revisionBefore = _fsm._getRevision();
            for (const call of calls) {
              _fsm._registerToolCall(call.toolName);
              // A fallback transition ends the episode; do not count the rest
              // of the calls from the same step.
              if (_fsm._getRevision() !== revisionBefore) break;
            }
            // All remaining history predates the fallback transition.
            if (_fsm._getRevision() !== revisionBefore) break;
          }

          processedSteps = steps.length;
        }

        lastRevision = _fsm._getRevision();

        if (_fsm.isLooping) {
          return { toolChoice: 'none' };
        }

        return { activeTools: activeToolNames(tools) };
      };

      return { tools, prepareStep };
    },
    refreshGate: base.refreshGate,
  };
}
