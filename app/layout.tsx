import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Python Evaluator",
  description: "Evaluate Python solutions with AI generated test cases.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
