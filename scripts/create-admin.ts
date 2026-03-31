/**
 * Create an admin account.
 * Usage: npx tsx scripts/create-admin.ts
 *
 * Set these env vars first:
 *   DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL || "admin@presentfathersfund.org";
  const password = process.env.ADMIN_PASSWORD || "changeme123!";
  const name = process.env.ADMIN_NAME || "Admin";

  const hash = await bcrypt.hash(password, 12);
  const admin = await prisma.admin.upsert({
    where: { email },
    update: { password_hash: hash, display_name: name },
    create: { email, password_hash: hash, display_name: name, role: "superadmin" },
  });

  console.log(`✅ Admin created: ${admin.email} (role: ${admin.role})`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
