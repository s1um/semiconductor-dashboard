"use server";

import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SESSION_SECONDS, signSession } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

export type LoginState = { error: string; email: string } | null;

// 없는 이메일이어도 비밀번호 비교에 같은 시간을 쓴다.
// 응답 속도로 "가입된 이메일인지" 알아내지 못하게 하려는 것이다.
const DUMMY_HASH = bcrypt.hashSync("no-such-user", 10);

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  let user;
  try {
    user = await prisma.user.findUnique({ where: { email } });
  } catch (error) {
    console.error("[login] DB 연결 실패", error);
    return { error: "DB에 연결하지 못했어요. .env의 DATABASE_URL과 마이그레이션을 확인하세요.", email };
  }

  const ok = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !ok) {
    return { error: "이메일 또는 비밀번호가 맞지 않아요.", email };
  }

  const token = await signSession({ userId: user.id, email: user.email, role: user.role });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, // 자바스크립트로 못 꺼낸다
    secure: process.env.NODE_ENV === "production", // 배포 환경에서는 https로만 보낸다
    sameSite: "lax", // 다른 사이트가 보낸 폼에는 쿠키를 붙이지 않는다
    maxAge: SESSION_SECONDS,
    path: "/",
  });
  redirect("/dashboard");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}
