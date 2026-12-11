import "./globals.css";
import { brandLogoUrl } from "@/components/BrandLogo";
import { StorefrontProvider } from "@/components/StorefrontProvider";

export const metadata = {
  title: "Shoba Collection | Jewellery Catalogue",
  description: "Explore Shoba Collection jewellery and manage its catalogue.",
  icons: {
    icon: [{ url: brandLogoUrl, type: "image/png" }],
  },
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
