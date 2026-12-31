export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-shell page-enter">
      <span className="page-curtain" aria-hidden="true"><i/><i/><i/></span>
      {children}
    </div>
  );
}
