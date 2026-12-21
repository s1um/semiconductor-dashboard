import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // 실습용 계정. 다른 사람에게 주소를 공개하기 전에 비밀번호를 바꿀 것!
  const password = await bcrypt.hash("test1234", 10);
  await prisma.user.createMany({
    data: [
      { email: "admin@test.com", password, role: "ADMIN" },
      { email: "operator@test.com", password, role: "OPERATOR" },
    ],
    skipDuplicates: true,
  });

  await prisma.line.createMany({
    data: [1, 2, 3, 4].map((id) => ({ id, name: `라인 ${id}` })),
    skipDuplicates: true,
  });

  await prisma.equipment.createMany({
    data: [
      { name: "PHOTO-01", type: "노광", lineId: 1 },
      { name: "ETCH-01", type: "식각", lineId: 1 },
      { name: "PHOTO-02", type: "노광", lineId: 2 },
      { name: "CVD-01", type: "증착", lineId: 2 },
      { name: "ETCH-02", type: "식각", lineId: 3 },
      { name: "CLEAN-01", type: "세정", lineId: 3 },
      { name: "IMP-01", type: "이온주입", lineId: 4 },
      { name: "INSP-01", type: "검사", lineId: 4 },
    ],
    skipDuplicates: true,
  });

  console.log("계정 2개, 라인 4개, 예시 설비 8대를 준비했어요.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
