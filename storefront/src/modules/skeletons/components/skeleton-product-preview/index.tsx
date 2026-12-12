const SkeletonProductPreview = () => {
  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[var(--surface-card)] p-2 motion-reduce:animate-none"
      aria-hidden="true"
    >
      <div className="aspect-square animate-pulse rounded-xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
      <div className="flex flex-1 flex-col gap-3 px-2 pb-2 pt-4">
        <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="mt-auto h-5 w-1/2 animate-pulse rounded bg-[var(--bg-surface)] motion-reduce:animate-none" />
        <div className="h-10 animate-pulse rounded-xl bg-[var(--bg-surface)] motion-reduce:animate-none" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview
