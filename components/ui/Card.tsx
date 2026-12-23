export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`min-w-0 rounded-xl border border-line bg-card p-4 sm:p-6 ${className}`}>{children}</div>;
}
