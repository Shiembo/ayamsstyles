import Image from "next/image";

export function Logo({ size = 40, className = "" }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/logo.jpg"
      alt="AYAMSSTYLES"
      width={size}
      height={size}
      className={`object-cover ${className}`}
      priority
    />
  );
}
