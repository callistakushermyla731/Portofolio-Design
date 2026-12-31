export function TiltCard({ children, className = "" }: {
  children: React.ReactNode;
  className?: string;
  max?: number;
  shine?: boolean;
}) {
  return <div className={"tilt " + className}>{children}</div>;
}
