export function Sparkle({className=""}:{className?:string}) {
  return <svg className={className} viewBox="0 0 64 64" aria-hidden="true"><path d="M32 2C35 20 43 28 62 32 43 35 35 43 32 62 28 43 20 35 2 32 20 28 28 20 32 2Z" fill="currentColor" stroke="#28203d" strokeWidth="2.5" strokeLinejoin="round"/></svg>;
}
export function Flower({className=""}:{className?:string}) {
  return <svg className={className} viewBox="0 0 100 100" aria-hidden="true"><path d="M50 22C31 -9 12 11 25 32 0 21 -8 47 20 52 -5 65 10 87 31 72 27 102 54 106 57 78 75 102 96 82 77 63 108 61 105 35 78 37 93 13 68 -1 55 23Z" fill="#ff83b8" stroke="#28203d" strokeWidth="3.5" strokeLinejoin="round"/><circle cx="49" cy="50" r="16" fill="#fff45c" stroke="#28203d" strokeWidth="3"/><path d="M43 47v3m12-3v3m-13 5q7 7 14 0" fill="none" stroke="#28203d" strokeWidth="2.5" strokeLinecap="round"/></svg>;
}
export function BrandMark(){return <span className="brand-mark" aria-hidden="true"><img src="/butterfly.svg" alt=""/></span>}
