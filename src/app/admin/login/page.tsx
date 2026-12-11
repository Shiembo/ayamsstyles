import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/logo";
import { getAdmin } from "@/lib/session";

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-5">
      <Logo size={72} className="ring-1 ring-line" />
      <h1 className="mt-6 mb-8 type-page">Studio</h1>
      <LoginForm />
    </main>
  );
}
