import { db } from "../../database/db";
import { tasks } from "../../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { CreateTaskInput, UpdateTaskInput } from "./tasks.validation";

export class TasksService {
  static async getAll() {
    return db.query.tasks.findMany({
      with: {
        assignedUser: { columns: { id: true, name: true, email: true } },
        creator: { columns: { id: true, name: true } },
      },
      orderBy: (tasks, { desc }) => [desc(tasks.createdAt)],
    });
  }

  static async getById(id: string) {
    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, id),
      with: {
        assignedUser: { columns: { id: true, name: true, email: true } },
        creator: { columns: { id: true, name: true } },
      },
    });
    if (!task) throw new AppError("Task not found.", 404);
    return task;
  }

  static async create(data: CreateTaskInput, createdBy: string) {
    const [task] = await db
      .insert(tasks)
      .values({
        title: data.title,
        description: data.description,
        status: data.status,
        priority: data.priority,
        assignedTo: data.assignedTo,
        createdBy,
        deadline: data.deadline ? new Date(data.deadline) : undefined,
      })
      .returning();
    return task;
  }

  static async update(id: string, data: UpdateTaskInput) {
    const existing = await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
    if (!existing) throw new AppError("Task not found.", 404);

    const [task] = await db
      .update(tasks)
      .set({
        ...(data.title !== undefined && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.status !== undefined && { status: data.status }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.assignedTo !== undefined && { assignedTo: data.assignedTo }),
        ...(data.deadline !== undefined && {
          deadline: data.deadline ? new Date(data.deadline) : null,
        }),
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  static async delete(id: string) {
    const existing = await db.query.tasks.findFirst({ where: eq(tasks.id, id) });
    if (!existing) throw new AppError("Task not found.", 404);

    await db.delete(tasks).where(eq(tasks.id, id));
    return { id };
  }
}
