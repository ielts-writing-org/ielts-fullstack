import { error } from "@sveltejs/kit";
import { env } from "cloudflare:workers";
import { recordAdminAction } from "#lib/server/data/admin-audit-logs.ts";
import { findTaskById, sharePersonalTask } from "#lib/server/data/tasks.ts";
import type { AppDb } from "#lib/server/db/index.ts";
import { getTaskImagePath } from "#lib/domain/task-image.ts";

/** Shares only the selected question, retaining its content and practice-session links. */
export async function shareTaskWithAllLearners(taskId: string, actorId: string, db: AppDb) {
	const task = await findTaskById(taskId, db);
	if (!task || task.deletedAt) error(404, "Active question not found.");
	if (task.userId === null) error(400, "This question already belongs to the shared bank.");
	if (!task.prompt.trim()) error(400, "Add a question prompt before sharing it.");
	if (task.category === "1" && (
		!task.imageName || !(await env.IELTS_WRITING_BUCKET.head(getTaskImagePath(task.imageName)))
	)) {
		error(400, "Task 1 needs an available image before it can be shared.");
	}
	const shared = await sharePersonalTask(task.id, task.userId, task.updatedAt, db);
	if (!shared) error(409, "Question changed while it was being shared. Reload and try again.");
	await recordAdminAction(actorId, "task.share", "task", task.id, {
		previousOwnerId: task.userId,
		published: true
	});
	return { success: true };
}
