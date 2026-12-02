import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Veyra Orbital home">
      <span className="brand-mark" aria-hidden="true"><span /></span>
      <span className="brand-wordmark">VEYRA<span>ORBITAL</span></span>
    </Link>
  );
}
