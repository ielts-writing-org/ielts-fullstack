import { describe, expect, it } from "vitest";
import {
	getPromptAcceptableWordCount,
	getResponseIdealWordCount,
	TASK_RESPONSE_IDEAL_WORDS,
	taskPromptSchema
} from "./task.ts";
import { createMockString } from "#lib/testing/test.ts";

describe.concurrent("taskPromptSchema", () => {
	const min = getPromptAcceptableWordCount();

	it.each([
		["accepts", min, true],
		["accepts", min + 18, true],
		["rejects", min - 5, false]
	])("%s prompt with %i word(s)", (_, length, expected) => {
		const prompt = createMockString(length);
		expect(taskPromptSchema.safeParse(prompt).success).toBe(expected);
	});

	it("counts words across multiple whitespace kinds", () => {
		const prompt = `${Array.from({ length: 15 }, (_, i) => `word${i}`).join("\n\t ")}`;
		expect(taskPromptSchema.safeParse(prompt).success).toBe(true);
	});

	it("rejects empty and non-string prompts", () => {
		expect(taskPromptSchema.safeParse("").success).toBe(false);
		expect(taskPromptSchema.safeParse("   ").success).toBe(false);
		expect(taskPromptSchema.safeParse(42).success).toBe(false);
	});
});

describe("getResponseIdealWordCount", () => {
	it("uses the official Task 1 minimum word count", () => {
		expect(getResponseIdealWordCount("1")).toBe(150);
	});

	it("uses the official Task 2 minimum word count", () => {
		expect(getResponseIdealWordCount("2")).toBe(250);
	});

	it.each([
		["1" as const, 150],
		["2" as const, 250]
	])("matches the ideal-word table for Task %s", (category, ideal) => {
		expect(TASK_RESPONSE_IDEAL_WORDS[category]).toBe(ideal);
	});
});
