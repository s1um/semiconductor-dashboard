import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="w-full max-w-sm rounded-lg bg-panel p-6">
        <h1 className="text-xl font-bold">반도체 공정 운영 대시보드</h1>
        <LoginForm />
      </div>
    </main>
  );
}
