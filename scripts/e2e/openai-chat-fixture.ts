// A local OpenAI-compatible chat-completions server for offline host E2E runs: each turn it
// streams the next planned tool call, one per turn, then a final text reply. No model runs.
import { once } from 'node:events';
import { createServer } from 'node:http';
import type { Server } from 'node:http';

export interface PlannedCall {
  readonly arguments: Record<string, unknown>;
  readonly id: string;
  readonly name: string;
}

export interface ChatFixture {
  /** Raw request bodies, in arrival order. */
  readonly bodies: string[];
  readonly port: number;
  readonly server: Server;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Tool results in a request, keyed by the tool call they answer. */
export const toolMessages = (body: unknown): Map<string, string> =>
  new Map(
    (isRecord(body) && Array.isArray(body.messages) ? body.messages : [])
      .filter((message: unknown) => isRecord(message) && message.role === 'tool')
      .map((message: Record<string, unknown>): [string, string] => [
        String(message.tool_call_id),
        typeof message.content === 'string' ? message.content : JSON.stringify(message.content),
      ]),
  );

const chunk = (delta: unknown, finish: string | null): string =>
  `data: ${JSON.stringify({
    choices: [{ delta, finish_reason: finish, index: 0 }],
    created: 1,
    id: 'chatcmpl-local',
    model: 'fake',
    object: 'chat.completion.chunk',
  })}\n\n`;

export const startChatFixture = async (plan: readonly PlannedCall[]): Promise<ChatFixture> => {
  const bodies: string[] = [];
  const server = createServer((request, response) => {
    let raw = '';
    request.on('data', (data: Buffer) => {
      raw += data.toString('utf-8');
    });
    request.on('end', () => {
      if (request.method !== 'POST') {
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify({ data: [{ id: 'fake', object: 'model' }], object: 'list' }));
        return;
      }
      bodies.push(raw);
      const next = plan[toolMessages(JSON.parse(raw)).size];
      const delta =
        next === undefined
          ? { content: 'Done.', role: 'assistant' }
          : {
              role: 'assistant',
              tool_calls: [
                {
                  function: { arguments: JSON.stringify(next.arguments), name: next.name },
                  id: next.id,
                  index: 0,
                  type: 'function',
                },
              ],
            };
      response.setHeader('Content-Type', 'text/event-stream');
      response.end(
        `${chunk(delta, null)}${chunk({}, next === undefined ? 'stop' : 'tool_calls')}data: [DONE]\n\n`,
      );
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  return {
    bodies,
    port: typeof address === 'object' && address !== null ? address.port : 0,
    server,
  };
};
