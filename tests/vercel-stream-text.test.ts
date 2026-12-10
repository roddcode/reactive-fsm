import { describe, expect, it } from 'vitest';
import { isStepCount, jsonSchema, simulateReadableStream, streamText } from 'ai';
import { MockLanguageModelV3 } from 'ai/test';
import { createFSM, createVercelAdapter } from '../src/index';

const usage = {
  inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 1, text: 1, reasoning: 0 },
};

describe('Vercel AI SDK 7 — streamText integration', () => {
  it('updates tools after a streamed tool transition and disables calls at the budget', async () => {
    const fsm = createFSM({
      initialState: 'A', states: ['A', 'B'], tools: { A: ['first'], B: ['second'] },
      loopShield: { enabled: true, maxConsecutiveTools: 1 },
    });
    const schema = jsonSchema({ type: 'object', properties: {} });
    const adapter = createVercelAdapter(fsm, [
      { name: 'first', gates: ['A'], build: () => ({
        inputSchema: schema, execute: async () => { fsm.transitionTo('B'); return 'ok'; },
      }) },
      { name: 'second', gates: ['B'], build: () => ({
        inputSchema: schema, execute: async () => 'ok',
      }) },
    ], {});
    const model = new MockLanguageModelV3({
      doStream: [
        { stream: simulateReadableStream({ chunks: [
          { type: 'stream-start', warnings: [] },
          { type: 'tool-call', toolName: 'first', toolCallId: 'call-1', input: '{}' },
          { type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage },
        ] }) },
        { stream: simulateReadableStream({ chunks: [
          { type: 'stream-start', warnings: [] },
          { type: 'tool-call', toolName: 'second', toolCallId: 'call-2', input: '{}' },
          { type: 'finish', finishReason: { unified: 'tool-calls', raw: undefined }, usage },
        ] }) },
        { stream: simulateReadableStream({ chunks: [
          { type: 'stream-start', warnings: [] },
          { type: 'text-start', id: 'text' },
          { type: 'text-delta', id: 'text', delta: 'done' },
          { type: 'text-end', id: 'text' },
          { type: 'finish', finishReason: { unified: 'stop', raw: undefined }, usage },
        ] }) },
      ],
    });
    const result = streamText({
      model, prompt: 'Start the flow', ...adapter.inject(), stopWhen: isStepCount(3),
    });
    expect(await result.text).toBe('done');
    expect(fsm.currentState).toBe('B');
    expect(model.doStreamCalls).toHaveLength(3);
    expect(model.doStreamCalls[0].tools?.map(tool => tool.name)).toEqual(['first']);
    expect(model.doStreamCalls[1].tools?.map(tool => tool.name)).toEqual(['second']);
    expect(model.doStreamCalls[2].toolChoice).toEqual({ type: 'none' });
  });
});
