import { db } from "./db";
import { roles, permissions, rolePermissions, users } from "./schema";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const PERMISSIONS = [
  { name: "View Dashboard", slug: "view_dashboard", description: "Access the dashboard" },
  { name: "Manage Users", slug: "manage_users", description: "Create, edit, delete users" },
  { name: "Create Leads", slug: "create_leads", description: "Create and manage leads" },
  { name: "View Leads", slug: "view_leads", description: "View leads list" },
  { name: "View Tasks", slug: "view_tasks", description: "View and manage tasks" },
  { name: "View Reports", slug: "view_reports", description: "Access reports" },
  { name: "View Audit Log", slug: "view_audit_log", description: "View audit logs" },
  { name: "Manage Permissions", slug: "manage_permissions", description: "Manage role and user permissions" },
  { name: "Manage Settings", slug: "manage_settings", description: "Manage system settings" },
  { name: "View Customer Portal", slug: "view_customer_portal", description: "Access customer portal" },
];

const ROLES = [
  { name: "Admin", description: "Full system access" },
  { name: "Manager", description: "Team management and oversight" },
  { name: "Agent", description: "Field operations" },
  { name: "Customer", description: "Customer portal access" },
];

// Which roles get which permission slugs
const ROLE_PERMISSION_MAP: Record<string, string[]> = {
  Admin: PERMISSIONS.map((p) => p.slug), // Admin gets all
  Manager: [
    "view_dashboard",
    "view_leads",
    "create_leads",
    "view_tasks",
    "view_reports",
  ],
  Agent: ["view_dashboard", "view_leads", "create_leads", "view_tasks"],
  Customer: ["view_dashboard", "view_customer_portal"],
};

async function seed() {
  console.log("🌱 Seeding database...");

  // 1. Insert permissions
  console.log("  → Inserting permissions...");
  await db.insert(permissions).values(PERMISSIONS).onConflictDoNothing();
  const allPerms = await db.select().from(permissions);
  console.log(`  ✓ ${allPerms.length} permissions in db`);

  // 2. Insert roles
  console.log("  → Inserting roles...");
  await db.insert(roles).values(ROLES).onConflictDoNothing();
  const allRoles = await db.select().from(roles);
  console.log(`  ✓ ${allRoles.length} roles in db`);

  // 3. Assign permissions to roles
  console.log("  → Assigning permissions to roles...");
  for (const role of allRoles) {
    const permSlugs = ROLE_PERMISSION_MAP[role.name] || [];
    const matchingPerms = allPerms.filter((p) => permSlugs.includes(p.slug));

    if (matchingPerms.length > 0) {
      await db
        .insert(rolePermissions)
        .values(
          matchingPerms.map((perm) => ({
            roleId: role.id,
            permissionId: perm.id,
          }))
        )
        .onConflictDoNothing();
    }
    console.log(`  ✓ ${role.name}: ${matchingPerms.length} permissions assigned`);
  }

  // 4. Create admin user
  console.log("  → Creating admin user...");
  const adminRole = allRoles.find((r) => r.name === "Admin");
  if (adminRole) {
    const passwordHash = await bcrypt.hash("admin123", 12);
    await db
      .insert(users)
      .values({
        name: "Super Admin",
        email: "admin@rbac.com",
        passwordHash,
        roleId: adminRole.id,
        status: "active",
      })
      .onConflictDoNothing();
    console.log("  ✓ Admin user created (admin@rbac.com / admin123)");
  }

  console.log("\n✅ Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
