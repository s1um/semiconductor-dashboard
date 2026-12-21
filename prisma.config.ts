import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // migrate는 이 주소로 접속한다. generate는 주소가 없어도 동작한다.
    url: process.env.DATABASE_URL ?? "",
  },
});
