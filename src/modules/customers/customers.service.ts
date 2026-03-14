import { db } from "../../database/db";
import { customers } from "../../database/schema";
import { eq } from "drizzle-orm";
import { AppError } from "../../utils/appError";
import { CreateCustomerInput, UpdateCustomerInput } from "./customers.validation";

export class CustomersService {
  static async getAll() {
    return db.query.customers.findMany({
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
      orderBy: (customers, { desc }) => [desc(customers.createdAt)],
    });
  }

  static async getById(id: string) {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.id, id),
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
    });
    if (!customer) throw new AppError("Customer not found.", 404);
    return customer;
  }

  static async getByUserId(userId: string) {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.userId, userId),
      with: {
        user: { columns: { id: true, name: true, email: true } },
      },
    });
    if (!customer) throw new AppError("Customer profile not found.", 404);
    return customer;
  }

  static async create(data: CreateCustomerInput) {
    const [customer] = await db.insert(customers).values(data).returning();
    return customer;
  }

  static async update(id: string, data: UpdateCustomerInput) {
    const existing = await db.query.customers.findFirst({
      where: eq(customers.id, id),
    });
    if (!existing) throw new AppError("Customer not found.", 404);

    const [customer] = await db
      .update(customers)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return customer;
  }
}
