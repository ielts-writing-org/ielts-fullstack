import { EventSourceParserStream, type EventSourceMessage } from "eventsource-parser/stream";

type AiStreamEvent = { type: "content" | "reasoning"; value: string };

export async function readAiStream(
	stream: ReadableStream<Uint8Array<ArrayBuffer>>,
	onContent: (value: string) => unknown,
	onDone: () => unknown | Promise<unknown>,
	onReasoning?: (value: string) => unknown
) {
	const reader = stream
		.pipeThrough(new TextDecoderStream())
		.pipeThrough(new EventSourceParserStream())
		.pipeThrough(
			new TransformStream<EventSourceMessage, AiStreamEvent>({
				transform(chunk, controller) {
					if (chunk.data === "[DONE]") {
						return;
					}

					try {
						const json = JSON.parse(chunk.data);
						const delta = json.choices?.[0]?.delta;
						if (!delta) {
							return;
						}

						const reasoning = delta.reasoning_content ?? delta.reasoning;
						if (reasoning) {
							controller.enqueue({ type: "reasoning", value: reasoning });
						}
						if (delta.content) {
							controller.enqueue({ type: "content", value: delta.content });
						}
					} catch {
						// Ignore non-JSON control signals or ping events
					}
				}
			})
		)
		.getReader();
	while (true) {
		const { done, value } = await reader.read();
		if (done) {
			await onDone();
			break;
		}
		if (value.type === "reasoning") {
			onReasoning?.(value.value);
		} else {
			onContent(value.value);
		}
	}
}
