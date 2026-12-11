import Image from "next/image";

export const brandLogoUrl = "https://i.postimg.cc/FzD2TwMY/Shoba-Collection-Luxury-Emblem.png";

export default function BrandLogo({ className = "" }) {
  return (
    <Image
      src={brandLogoUrl}
      alt="Shoba Collection"
      width={1536}
      height={1024}
      sizes="112px"
      className={`object-contain ${className}`}
    />
  );
}
