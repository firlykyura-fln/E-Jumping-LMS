import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";
import SiswaSidebar from "@/components/SiswaSidebar";

export default async function SiswaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "siswa") {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen lms-shell">
      <SiswaSidebar name={session.user.name ?? session.user.username} />
      <main className="flex-1 min-h-screen min-w-0">{children}</main>
    </div>
  );
}
