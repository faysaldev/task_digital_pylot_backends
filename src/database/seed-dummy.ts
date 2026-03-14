import { db } from "./db";
import { users, leads, tasks, auditLogs } from "./schema";
import { eq } from "drizzle-orm";
import dotenv from "dotenv";

dotenv.config();

async function seedDummyData() {
  console.log("🌱 Seeding dummy data for Reports and Dashboard...");

  // Get Admin user to assign things to
  const admin = await db.query.users.findFirst({
    where: eq(users.email, "admin@rbac.com"),
  });

  if (!admin) {
    console.log("❌ Admin user not found. Please run db:seed first.");
    process.exit(1);
  }

  console.log("  → Inserting mock leads...");
  const dummyLeads = [
    { title: "Enterprise License", company: "TechCorp Inc", status: "new", email: "contact@techcorp.com", createdBy: admin.id },
    { title: "Standard Package", company: "Digital Solutions", status: "contacted", email: "hello@digitalsol.com", createdBy: admin.id },
    { title: "Cloud Migration", company: "Cloud Systems", status: "qualified", email: "info@cloudsys.com", createdBy: admin.id },
    { title: "Consulting Services", company: "StartupXYZ", status: "won", email: "founder@startupxyz.com", createdBy: admin.id },
    { title: "Security Audit", company: "SecureNet", status: "lost", email: "admin@securenet.com", createdBy: admin.id },
    { title: "Web Application", company: "Webify", status: "new", email: "hi@webify.io", createdBy: admin.id },
  ];
  await db.insert(leads).values(dummyLeads).onConflictDoNothing();
  console.log(`  ✓ 6 mock leads created`);

  console.log("  → Inserting mock tasks...");
  const dummyTasks = [
    { title: "Review Q3 Report", priority: "high", status: "pending", assignedTo: admin.id, createdBy: admin.id },
    { title: "Call TechCorp CEO", priority: "urgent", status: "in_progress", assignedTo: admin.id, createdBy: admin.id },
    { title: "Update server packages", priority: "medium", status: "completed", assignedTo: admin.id, createdBy: admin.id },
    { title: "Fix login bug", priority: "high", status: "completed", assignedTo: admin.id, createdBy: admin.id },
    { title: "Write documentation", priority: "low", status: "pending", assignedTo: admin.id, createdBy: admin.id },
  ];
  await db.insert(tasks).values(dummyTasks).onConflictDoNothing();
  console.log(`  ✓ 5 mock tasks created`);

  console.log("  → Inserting mock audit logs...");
  const dummyAudit = [
    { actorId: admin.id, action: "USER_LOGIN", targetType: "system" },
    { actorId: admin.id, action: "UPDATE_PERMISSION", targetType: "user" },
    { actorId: admin.id, action: "CREATE_LEAD", targetType: "lead" },
    { actorId: admin.id, action: "CREATE_TASK", targetType: "task" },
    { actorId: admin.id, action: "VIEW_REPORT", targetType: "report" },
  ];
  await db.insert(auditLogs).values(dummyAudit).onConflictDoNothing();
  console.log(`  ✓ 5 mock audit logs created`);

  console.log("\n✅ Dummy data seed complete!");
  process.exit(0);
}

seedDummyData().catch((err) => {
  console.error("❌ Dummy seed failed:", err);
  process.exit(1);
});
