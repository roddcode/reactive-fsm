import type { FSMPublic } from '../core/machine.js';
import { buildToolsForGate, type ToolEntry } from '../core/tool-gating.js';
import { createBaseAdapter } from './base.js';

export interface LangChainFSMWrapper<TContext = any> {
  getTools(): Record<string, unknown>;
  shouldStop(): boolean;
  onToolCall(toolName?: string): void;
  onStateChange(gate: string): void;
}

export function wrapWithFSM<TContext = any>(
  fsm: FSMPublic,
  registry: ToolEntry<TContext>[],
  context: TContext,
): LangChainFSMWrapper<TContext> {
  const base = createBaseAdapter(fsm);
  return {
    getTools() {
      return buildToolsForGate(fsm.currentState, context, registry, fsm.allowedTools);
    },
    shouldStop: base.isLooping,
    onToolCall: base.registerToolCall,
    onStateChange: base.refreshGate,
  };
}
