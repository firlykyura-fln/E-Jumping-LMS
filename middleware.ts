import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role;
    const jabatan = req.nextauth.token?.jabatan;

    if (pathname.startsWith("/admin") && role !== "admin") {
      const url = req.nextUrl.clone();
      url.pathname = "/akses-ditolak";
      url.search = `?dari=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/guru") && role !== "guru") {
      const url = req.nextUrl.clone();
      url.pathname = "/akses-ditolak";
      url.search = `?dari=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    if (pathname.startsWith("/siswa") && role !== "siswa") {
      const url = req.nextUrl.clone();
      url.pathname = "/akses-ditolak";
      url.search = `?dari=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    if (
      pathname.startsWith("/kurikulum") &&
      !(role === "petugas" && jabatan === "Kurikulum")
    ) {
      const url = req.nextUrl.clone();
      url.pathname = "/akses-ditolak";
      url.search = `?dari=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    if (
      pathname.startsWith("/kepsek") &&
      !(role === "petugas" && jabatan === "Kepala Sekolah")
    ) {
      const url = req.nextUrl.clone();
      url.pathname = "/akses-ditolak";
      url.search = `?dari=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/admin/:path*",
    "/guru/:path*",
    "/siswa/:path*",
    "/kurikulum/:path*",
    "/kepsek/:path*",
  ],
};
