"use client";

import { useActionState } from "react";
import { login } from "@/app/actions/auth";

const field = "mt-1 w-full rounded-md border border-line bg-bg px-3 py-2 text-ink";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);

  return (
    <form action={action} className="mt-6 space-y-4">
      <label className="block text-sm text-muted">
        이메일
        <input name="email" type="email" required autoComplete="username" defaultValue={state?.email} className={field} />
      </label>
      <label className="block text-sm text-muted">
        비밀번호
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state && <p role="alert" className="text-sm text-danger">{state.error}</p>}
      <button disabled={pending} className="w-full cursor-pointer rounded-md bg-brand py-2.5 font-semibold text-bg disabled:opacity-60">
        {pending ? "확인 중" : "로그인"}
      </button>
    </form>
  );
}
