import Link from "next/link";

export function Pagination({ page, more, filters }: {
  page: number;
  more: boolean;
  filters: Record<string, string | undefined>;
}) {
  if (page === 1 && !more) return null;
  function href(n: number) {
    const query = new URLSearchParams({ page: String(n) });
    for (const [key, value] of Object.entries(filters)) {
      if (typeof value === "string" && value) query.set(key, value);
    }
    return "?" + query.toString();
  }
  return (
    <nav aria-label="Halaman hasil" className="mt-8 flex items-center justify-center gap-4 text-sm">
      {page > 1 && <Link className="font-bold text-accent-hover" href={href(page - 1)}>Sebelumnya</Link>}
      <span aria-current="page">Halaman {page}</span>
      {more && <Link className="font-bold text-accent-hover" href={href(page + 1)}>Berikutnya</Link>}
    </nav>
  );
}
