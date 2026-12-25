import Image from "next/image";

export function VaultLogo() {
  return (
    <Image
      src="/icon.svg"
      alt=""
      width={24}
      height={24}
      unoptimized
      className="size-6 shrink-0 dark:invert"
    />
  );
}
