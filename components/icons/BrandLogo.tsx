import Image from 'next/image';

/**
 * The Learning Adventures logo: the Crew Badge (the six Rift Crew kids in the
 * gold Rift ring, with the name on a ribbon).
 *
 * The picture is public/images/brand/crew-badge.png (512 x 493, transparent
 * background). The small version for browser tabs and phone home screens is
 * the Crew Icon (public/favicon.ico, apple-touch-icon.png, icon-192.png,
 * icon-512.png). Both came from the logo files Mansa picked on 2026-12-09.
 *
 * `size` is the badge's height in pixels. At header size the ribbon text is
 * too small to read, so the header and footer show the name next to it.
 */
export const CREW_BADGE = {
  src: '/images/brand/crew-badge.png',
  width: 512,
  height: 493,
};

export default function BrandLogo({
  size = 52,
  priority = false,
  className,
}: {
  size?: number;
  /** Load it right away (use for the header, which is on every page). */
  priority?: boolean;
  className?: string;
}) {
  const width = Math.round((size * CREW_BADGE.width) / CREW_BADGE.height);
  return (
    <Image
      src={CREW_BADGE.src}
      alt=""
      width={width}
      height={size}
      priority={priority}
      className={className}
      style={{ width, height: size }}
    />
  );
}
