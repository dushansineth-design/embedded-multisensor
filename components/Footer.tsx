"use client";

interface FooterProps {
  title: string;
}

export default function Footer({ title }: FooterProps) {
  return (
    <footer className="card-surface mt-8 rounded-xl px-4 py-5 text-sm text-slate-300">
      <p className="font-semibold">{title}</p>
      <div className="mt-3 grid gap-1 text-slate-400">
        
      </div>
      
    </footer>
  );
}

