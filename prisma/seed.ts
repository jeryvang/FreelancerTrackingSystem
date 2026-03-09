import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const SUPER_ADMIN_USERNAME = "administrator";
const SUPER_ADMIN_PASSWORD = "12345678";

async function main() {
  const existing = await prisma.user.findUnique({
    where: { username: SUPER_ADMIN_USERNAME },
  });
  if (existing) {
    console.log("Super admin already exists, skip seed.");
    return;
  }
  const passwordHash = await hash(SUPER_ADMIN_PASSWORD, 12);
  await prisma.user.create({
    data: {
      username: SUPER_ADMIN_USERNAME,
      passwordHash,
      role: "admin",
      name: "Super Admin",
    },
  });
  console.log("Super admin created: username = administrator");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
