import Image from "next/image";
import { demoPhoto } from "../../demo/photos";
import { initials } from "../initials";

export type Person = { name: string; email: string | null };

type Props = {
  person: Person;
  /** Size of the circle and of the letters. */
  className?: string;
  /** For a large photo at the top of a page: it loads first. */
  eager?: boolean;
};

/** Decorative: the name is always written beside it. */
export function Avatar({ person: { name, email }, className = "size-10 text-sm", eager = false }: Props) {
  const photo = demoPhoto(email);
  const shape = `shrink-0 rounded-full ${className}`;

  if (photo) {
    return (
      // The files are already small, so the optimizer has nothing to add.
      <Image
        src={photo}
        alt=""
        width={144}
        height={144}
        unoptimized
        loading={eager ? "eager" : "lazy"}
        draggable={false}
        className={`bg-tint object-cover ${shape}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`grid place-items-center bg-tint font-bold tracking-tight text-tint-ink ${shape}`}
    >
      {initials(name)}
    </span>
  );
}
