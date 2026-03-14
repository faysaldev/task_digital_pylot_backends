import { db } from "../../database/db";
import { leads } from "../../database/schema";
import { eq, desc } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { CreateLeadInput, UpdateLeadInput } from "./leads.validation";

export class LeadsService {
  static async getAll() {
    return db.query.leads.findMany({
      with: {
        assignedUser: { columns: { id: true, name: true, email: true } },
        creator: { columns: { id: true, name: true } },
      },
      orderBy: (leads, { desc }) => [desc(leads.createdAt)],
    });
  }

  static async getById(id: string) {
    const lead = await db.query.leads.findFirst({
      where: eq(leads.id, id),
      with: {
        assignedUser: { columns: { id: true, name: true, email: true } },
        creator: { columns: { id: true, name: true } },
      },
    });
    if (!lead) throw new AppError("Lead not found.", 404);
    return lead;
  }

  static async create(data: CreateLeadInput, createdBy: string) {
    const [lead] = await db
      .insert(leads)
      .values({ ...data, createdBy })
      .returning();
    return lead;
  }

  static async update(id: string, data: UpdateLeadInput) {
    const existing = await db.query.leads.findFirst({ where: eq(leads.id, id) });
    if (!existing) throw new AppError("Lead not found.", 404);

    const [lead] = await db
      .update(leads)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(leads.id, id))
      .returning();
    return lead;
  }

  static async delete(id: string) {
    const existing = await db.query.leads.findFirst({ where: eq(leads.id, id) });
    if (!existing) throw new AppError("Lead not found.", 404);

    await db.delete(leads).where(eq(leads.id, id));
    return { id };
  }
}
