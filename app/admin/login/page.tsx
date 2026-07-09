import { AdminLoginForm } from "@/components/admin-login-form";
import { Panel } from "@/components/ui/panel";

export default async function AdminLoginPage({
  searchParams
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const initialError = params.error === "unauthorized" ? "This user is not marked as an admin." : "";

  return (
    <section className="px-6 py-16">
      <div className="mx-auto max-w-xl">
        <Panel>
          <p className="text-xs uppercase tracking-[0.24em] text-amberglow">Admin access</p>
          <h1 className="mt-3 text-4xl font-semibold text-paper">Sign in to the operations dashboard.</h1>
          <p className="mt-3 text-sm leading-7 text-mist">
            Use Supabase Auth credentials for a user whose `auth.users.id` exists in `admin_users`.
          </p>
          <div className="mt-8">
            <AdminLoginForm initialError={initialError} />
          </div>
        </Panel>
      </div>
    </section>
  );
}
