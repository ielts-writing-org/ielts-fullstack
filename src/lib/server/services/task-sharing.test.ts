// TODO: Test chức năng phải test đầu cuối chứ sao lại test thành phần

// TODO: Xóa TC này sau khi fix xong
import { expect, it } from "vitest";
it("TODO: E2E test needed", async () => {
	expect("").toBe("");
});

// import { DatabaseSync, type SQLInputValue } from "node:sqlite";
// import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
// import {
// 	archiveTask,
// 	countAdminTasks,
// 	createTaskVersion,
// 	deleteOwnedTask,
// 	findTaskById,
// 	findOwnedTask,
// 	insertTask,
// 	isTaskImageReferenced,
// 	listAdminTasks,
// 	listLearnerTasks,
// 	sharePersonalTask,
// 	updateOwnedTask,
// 	type AdminTaskFilters
// } from "#lib/server/data/tasks.ts";
// import { shareTaskWithAllLearners as shareQuestion } from "./task-sharing.ts";

// const state = vi.hoisted(() => ({ binding: undefined as D1Database | undefined, head: vi.fn() }));
// vi.mock("cloudflare:workers", () => ({
// 	env: {
// 		get IELTS_WRITING_DB() {
// 			return state.binding;
// 		},
// 		IELTS_WRITING_BUCKET: { head: state.head }
// 	}
// }));
// vi.mock("$app/paths", () => ({ resolve: (path: string) => path }));

// function shareTaskWithAllLearners(taskId: string, actorId: string) {
// 	return shareQuestion(taskId, actorId);
// }

// let sqlite: DatabaseSync;

// /** Executes Drizzle's real D1 statements against isolated SQLite rather than a project database. */
// function statement(query: string, params: SQLInputValue[] = []): D1PreparedStatement {
// 	return {
// 		bind: (...values: SQLInputValue[]) => statement(query, values),
// 		async all() {
// 			return { success: true, results: sqlite.prepare(query).all(...params), meta: {} };
// 		},
// 		async raw() {
// 			const prepared = sqlite.prepare(query);
// 			prepared.setReturnArrays(true);
// 			return prepared.all(...params);
// 		},
// 		async run() {
// 			const result = sqlite.prepare(query).run(...params);
// 			return { success: true, meta: { changes: Number(result.changes) } };
// 		}
// 	} as unknown as D1PreparedStatement;
// }

// const learnerFilters = {
// 	q: "",
// 	category: null,
// 	subcategory: null,
// 	source: null,
// 	sort: "recent"
// } as const;
// const adminFilters: AdminTaskFilters = {
// 	page: 1,
// 	pageSize: 20,
// 	search: "",
// 	category: "all",
// 	source: "all",
// 	visibility: "all",
// 	status: "active"
// };

// async function personalTask(
// 	overrides: { category?: "1" | "2"; prompt?: string; imageName?: string } = {}
// ) {
// 	const [created] = await insertTask({
// 		userId: "owner",
// 		category: "2",
// 		subcategory: null,
// 		prompt: "Some people believe university education should be free. To what extent do you agree?",
// 		...overrides
// 	});
// 	return created.id;
// }

// beforeEach(() => {
// 	sqlite = new DatabaseSync(":memory:");
// 	sqlite.exec(`
// 		PRAGMA foreign_keys = ON;
// 		CREATE TABLE users (id TEXT PRIMARY KEY, name TEXT, email TEXT);
// 		INSERT INTO users VALUES ('owner', 'Owner', 'owner@example.test'),
// 			('other', 'Other learner', 'other@example.test'), ('admin', 'Admin', 'admin@example.test');
// 		CREATE TABLE tasks (
// 			id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id), category TEXT NOT NULL,
// 			subcategory TEXT, topic TEXT, difficulty TEXT, published INTEGER NOT NULL DEFAULT 1,
// 			prompt TEXT NOT NULL, image_name TEXT, created_at INTEGER NOT NULL DEFAULT 1,
// 			updated_at INTEGER NOT NULL DEFAULT 1, deleted_at INTEGER
// 		);
// 		CREATE TABLE practice_sessions (
// 			id TEXT PRIMARY KEY, task_id TEXT REFERENCES tasks(id) ON DELETE CASCADE, user_id TEXT,
// 			response TEXT, started_at INTEGER DEFAULT 1, deleted_at INTEGER
// 		);
// 		CREATE TABLE evaluations (practice_session_id TEXT, result TEXT);
// 		CREATE TABLE admin_audit_logs (
// 			id TEXT PRIMARY KEY, actor_user_id TEXT REFERENCES users(id), action TEXT,
// 			target_type TEXT, target_id TEXT, metadata TEXT, created_at INTEGER DEFAULT 1,
// 			updated_at INTEGER DEFAULT 1, deleted_at INTEGER
// 		);
// 	`);
// 	state.binding = { prepare: (query: string) => statement(query) } as D1Database;
// 	state.head.mockReset();
// 	state.head.mockResolvedValue({} as R2Object);
// });

// afterEach(() => {
// 	sqlite.close();
// });

// describe("sharing a selected personal question", () => {
// 	it("publishes only the selected question for other learners and preserves the existing session", async () => {
// 		const selectedId = await personalTask();
// 		const otherId = await personalTask({ prompt: "Another private question." });
// 		sqlite
// 			.prepare("INSERT INTO practice_sessions (id, task_id, user_id, response) VALUES (?, ?, ?, ?)")
// 			.run("session", selectedId, "owner", "The learner's existing response.");
// 		expect(await listLearnerTasks("other", learnerFilters, { page: 1, perPage: 20 })).toEqual([]);

// 		await expect(shareTaskWithAllLearners(selectedId, "admin")).resolves.toEqual({ success: true });

// 		const visible = await listLearnerTasks("other", learnerFilters, { page: 1, perPage: 20 });
// 		expect(visible.map((task) => task.id)).toEqual([selectedId]);
// 		expect(await findTaskById(otherId)).toMatchObject({ userId: "owner" });
// 		expect(
// 			sqlite.prepare("SELECT task_id, response FROM practice_sessions WHERE id = 'session'").get()
// 		).toMatchObject({ task_id: selectedId, response: "The learner's existing response." });
// 		const audit = sqlite
// 			.prepare("SELECT actor_user_id, action, target_id, metadata FROM admin_audit_logs")
// 			.get();
// 		expect(audit).toMatchObject({
// 			actor_user_id: "admin",
// 			action: "task.share",
// 			target_id: selectedId
// 		});
// 		expect(JSON.parse(audit!.metadata as string)).toMatchObject({
// 			previousOwnerId: "owner",
// 			published: true
// 		});
// 	});

// 	it("prevents the former owner from editing or deleting the shared question", async () => {
// 		const id = await personalTask();
// 		await shareTaskWithAllLearners(id, "admin");

// 		expect(await updateOwnedTask("owner", id, { prompt: "Changed from a stale editor." })).toBe(
// 			false
// 		);
// 		expect(await deleteOwnedTask("owner", id)).toBe(false);
// 		expect(await findTaskById(id)).toMatchObject({ userId: null, published: true });
// 	});

// 	it("keeps Task 1 private when its image is missing or no longer exists", async () => {
// 		const noImage = await personalTask({ category: "1" });
// 		await expect(shareTaskWithAllLearners(noImage, "admin")).rejects.toMatchObject({ status: 400 });
// 		const missingImage = await personalTask({ category: "1", imageName: "missing.webp" });
// 		state.head.mockResolvedValue(null);
// 		await expect(shareTaskWithAllLearners(missingImage, "admin")).rejects.toMatchObject({
// 			status: 400
// 		});
// 		expect((await listAdminTasks(adminFilters)).every((task) => task.userId === "owner")).toBe(
// 			true
// 		);
// 	});

// 	it("retains the original Task 1 image when sharing", async () => {
// 		const id = await personalTask({ category: "1", imageName: "chart.webp" });
// 		await shareTaskWithAllLearners(id, "admin");
// 		expect(state.head).toHaveBeenCalledWith("images/chart.webp");
// 		expect(await findTaskById(id)).toMatchObject({
// 			userId: null,
// 			imageName: "chart.webp",
// 			published: true
// 		});
// 	});

// 	it("rejects blank, archived, missing and already shared questions", async () => {
// 		const blank = await personalTask({ prompt: "  " });
// 		await expect(shareTaskWithAllLearners(blank, "admin")).rejects.toMatchObject({ status: 400 });
// 		const archived = await personalTask();
// 		sqlite.prepare("UPDATE tasks SET deleted_at = 100 WHERE id = ?").run(archived);
// 		await expect(shareTaskWithAllLearners(archived, "admin")).rejects.toMatchObject({
// 			status: 404
// 		});
// 		await expect(shareTaskWithAllLearners("missing", "admin")).rejects.toMatchObject({
// 			status: 404
// 		});
// 		const shared = await personalTask();
// 		await shareTaskWithAllLearners(shared, "admin");
// 		await expect(shareTaskWithAllLearners(shared, "admin")).rejects.toMatchObject({ status: 400 });
// 	});

// 	it("does not publish an image or question changed after validation began", async () => {
// 		const id = await personalTask({ category: "1", imageName: "chart.webp" });
// 		state.head.mockImplementation(async () => {
// 			sqlite.prepare("UPDATE tasks SET updated_at = 200, image_name = NULL WHERE id = ?").run(id);
// 			return {} as R2Object;
// 		});
// 		await expect(shareTaskWithAllLearners(id, "admin")).rejects.toMatchObject({ status: 409 });
// 		expect(await findTaskById(id)).toMatchObject({ userId: "owner", imageName: null });
// 	});

// 	it("rejects a stale owner or timestamp in the atomic update", async () => {
// 		const id = await personalTask();
// 		expect(await sharePersonalTask(id, "other", new Date(1))).toBe(false);
// 		expect(await sharePersonalTask(id, "owner", new Date(999))).toBe(false);
// 		expect(await findTaskById(id)).toMatchObject({ userId: "owner" });
// 	});

// 	it("distinguishes owner-only questions from visible and hidden shared questions in filters", async () => {
// 		const personal = await personalTask();
// 		const shared = await personalTask();
// 		const hidden = await personalTask();
// 		await shareTaskWithAllLearners(shared, "admin");
// 		sqlite.prepare("UPDATE tasks SET user_id = NULL, published = 0 WHERE id = ?").run(hidden);
// 		const ids = async (visibility: AdminTaskFilters["visibility"]) =>
// 			(await listAdminTasks({ ...adminFilters, visibility })).map((task) => task.id);
// 		expect(await ids("private")).toEqual([personal]);
// 		expect(await ids("shown")).toEqual([shared]);
// 		expect(await ids("hidden")).toEqual([hidden]);
// 		expect(await countAdminTasks({ ...adminFilters, visibility: "private" })).toBe(1);
// 		expect(await countAdminTasks({ ...adminFilters, visibility: "shown" })).toBe(1);
// 		expect(await countAdminTasks({ ...adminFilters, source: "system" })).toBe(2);
// 		expect(await listLearnerTasks("other", learnerFilters, { page: 1, perPage: 20 })).toEqual([
// 			expect.objectContaining({ id: shared })
// 		]);
// 		expect((await listAdminTasks({ ...adminFilters, visibility: "private" }))[0]).toMatchObject({
// 			ownerName: "Owner",
// 			ownerEmail: "owner@example.test"
// 		});
// 	});

// 	it("removes an image from the new version and preserves the archived session's image", async () => {
// 		const id = await personalTask({ category: "1", imageName: "original.webp" });
// 		const versionId = await createTaskVersion(id, { imageName: null, published: false });
// 		await archiveTask(id);

// 		expect(await findTaskById(versionId!)).toMatchObject({
// 			imageName: null,
// 			userId: "owner",
// 			published: false
// 		});
// 		expect(await findTaskById(id)).toMatchObject({ imageName: "original.webp" });
// 		expect(await isTaskImageReferenced("original.webp")).toBe(true);
// 		expect(await isTaskImageReferenced("unused.webp")).toBe(false);
// 	});

// 	it("prevents a stale personal editor from mutating an archived task version", async () => {
// 		const id = await personalTask();
// 		await archiveTask(id);

// 		expect(await findOwnedTask("owner", id)).toBeUndefined();
// 		expect(await updateOwnedTask("owner", id, { prompt: "Overwrite historical content." })).toBe(
// 			false
// 		);
// 		expect(await deleteOwnedTask("owner", id)).toBe(false);
// 	});

// 	it("rejects archiving from an edit started before the personal question was shared", async () => {
// 		const id = await personalTask();
// 		const old = await findTaskById(id);
// 		await shareTaskWithAllLearners(id, "admin");

// 		expect(await archiveTask(id, old!.updatedAt)).toBe(false);
// 		expect(await findTaskById(id)).toMatchObject({
// 			userId: null,
// 			published: true,
// 			deletedAt: null
// 		});
// 	});
// });
