import type { Metadata } from "next";
import "./globals.css";
import StoreProvider from "@/redux/StoreProvider";
import { AuthProvider } from "@/context/AuthContext";
import { AdminProvider } from "@/context/AdminContext";
import AdminShell from "@/components/AdminShell";

export const metadata: Metadata = {
  title: "Zovion Tech | Mission Control & Admin Dashboard",
  description: "Advanced management dashboard for Zovion Tech AI companion e-commerce store",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint to avoid a dark/light flash */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem('cocobot_admin_theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch(e){}`,
          }}
        />
      </head>
      <body className="antialiased bg-(--background) text-slate-100">
        <StoreProvider>
          <AuthProvider>
            <AdminProvider>
              <AdminShell>{children}</AdminShell>
            </AdminProvider>
          </AuthProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
