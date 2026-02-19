import { Header } from "@/components/headerr";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="grid place-items-center">
      <div className="border max-w-xl w-full border-border h-screen">
        <Header />
        {children}
      </div>
    </main>
  );
}
