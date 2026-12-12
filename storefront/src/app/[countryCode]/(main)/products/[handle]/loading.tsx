export default function ProductLoading() {
  return (
    <div
      className="content-container grid grid-cols-1 gap-8 py-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(20rem,0.8fr)] lg:gap-12"
      aria-busy="true"
    >
      <span className="sr-only">Loading product details</span>
      <div className="aspect-square animate-pulse rounded-2xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
      <div className="flex flex-col gap-5">
        <div className="h-7 w-4/5 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="h-8 w-1/3 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="mt-4 h-14 animate-pulse rounded-xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="h-14 animate-pulse rounded-xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="mt-4 h-48 animate-pulse rounded-2xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
      </div>
    </div>
  )
}
