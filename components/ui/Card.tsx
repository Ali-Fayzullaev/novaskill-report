export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`panel reveal ${className}`}>{children}</div>;
}
