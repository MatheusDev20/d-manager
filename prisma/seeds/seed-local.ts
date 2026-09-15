/**
 * Seed para o ambiente local (container "d-manager").
 * Idempotente: pode rodar quantas vezes precisar.
 *
 *   pnpm db:seed:local
 */
import { PrismaClient } from "../../app/generated/prisma";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const ORG_NAME = "Aktie Now";

const devs = [
  {
    name: "Guilherme Andara",
    picture: "https://avatars.githubusercontent.com/u/82895212?v=4",
    status: "ativo",
  },
  {
    name: "Matheus de Paula",
    picture: "https://avatars.githubusercontent.com/u/55402924?v=4",
    status: "ativo",
  },
  {
    name: "Renata Magno",
    picture: "https://avatars.githubusercontent.com/u/88847677?v=4",
    status: "ativo",
  },
  {
    name: "João Macedo",
    picture: "https://avatars.githubusercontent.com/u/22161697?v=4",
    status: "ativo",
  },
  {
    name: "Eduardo Meira",
    picture: "https://avatars.githubusercontent.com/u/41128583?v=4",
    status: "ativo",
  },
];

const localUser = {
  email: "mpaula@aktienow.com",
  name: "Matheus de Paula",
  password: "dmanager123",
  picture: "https://avatars.githubusercontent.com/u/55402924?v=4",
};

async function main() {
  const org =
    (await prisma.oRG.findFirst({ where: { name: ORG_NAME } })) ??
    (await prisma.oRG.create({
      data: { name: ORG_NAME, picture: "/aktienow.png" },
    }));

  for (const dev of devs) {
    const found = await prisma.developer.findFirst({
      where: { name: dev.name },
    });
    if (!found) await prisma.developer.create({ data: dev });
  }

  const { password, ...rest } = localUser;
  await prisma.users.upsert({
    where: { email: localUser.email },
    update: {},
    create: {
      ...rest,
      password: await bcrypt.hash(password, 10),
      organizationId: org.id,
    },
  });

  console.log(`Org: ${org.name}`);
  console.log(`Devs: ${await prisma.developer.count()}`);
  console.log(`Login: ${localUser.email} / ${password}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
