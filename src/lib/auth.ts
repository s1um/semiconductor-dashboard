import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "./jwt";
import { prisma } from "./prisma";

/** 인증: 너 누구야? */
export async function getSession() {
  const store = await cookies();
  return verifySession(store.get(SESSION_COOKIE)?.value);
}

export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/**
 * 인가: 너 이거 해도 돼?
 * 출입증에 적힌 역할은 최대 8시간 전 정보라서, 중요한 작업은 DB에서 다시 확인한다.
 */
export async function isAdmin() {
  const session = await getSession();
  if (!session) return false;
  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { role: true },
  });
  return user?.role === "ADMIN";
}

/** 관리자가 아니면 여기서 멈춘다. 페이지와 Server Action 양쪽에서 부른다. */
export async function requireAdmin() {
  await requireUser();
  if (!(await isAdmin())) redirect("/dashboard?denied=1");
}
