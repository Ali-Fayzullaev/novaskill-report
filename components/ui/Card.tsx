export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`min-w-0 rounded-2xl border border-line bg-card p-4 shadow-[0_12px_36px_rgba(31,41,55,0.05)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(31,41,55,0.09)] sm:p-6 ${className}`}>{children}</div>;
}
