import "./globals.css";
import { StorefrontProvider } from "@/components/StorefrontProvider";

export const metadata = {
  title: "AURELIA Atelier | Jewellery Catalogue",
  description: "Premium jewellery catalogue with secure admin workflows.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StorefrontProvider>{children}</StorefrontProvider>
      </body>
    </html>
  );
}
