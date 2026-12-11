export default function AppLoading() {
  return (
    <div className="space-y-7" aria-busy="true" aria-live="polite">
      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded-full bg-steel/20" />
        <div className="h-9 w-2/3 max-w-xl animate-pulse rounded-xl bg-night/10" />
        <div className="h-3 w-1/2 max-w-md animate-pulse rounded-full bg-steel/15" />
      </div>

      <div className="h-56 animate-pulse rounded-[2rem] bg-night/10" />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="h-28 animate-pulse rounded-[1.75rem] bg-panel/70" />
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="h-80 animate-pulse rounded-[1.75rem] bg-panel/70" />
        <div className="h-80 animate-pulse rounded-[1.75rem] bg-panel/70" />
      </div>

      <p className="text-center text-[10px] uppercase tracking-[0.24em] text-secondary/35">
        Merangkai detail yang sunyi…
      </p>
    </div>
  );
}
