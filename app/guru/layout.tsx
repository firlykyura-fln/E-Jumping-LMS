import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";
import GuruSidebar from "@/components/GuruSidebar";

export default async function GuruLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "guru") {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen lms-shell">
      <GuruSidebar name={session.user.name ?? session.user.username} />
      <main className="flex-1 min-h-screen">{children}</main>
    </div>
  );
}
