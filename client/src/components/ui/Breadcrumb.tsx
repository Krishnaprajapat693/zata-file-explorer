'use client';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbProps {
  bucket: string;
  prefix: string;
  onNavigate: (prefix: string) => void;
}

export default function Breadcrumb({ bucket, prefix, onNavigate }: BreadcrumbProps) {
  const parts = prefix.split('/').filter(Boolean);

  return (
    <nav className="flex items-center gap-1 text-sm flex-wrap">
      <button onClick={() => onNavigate('')}
        className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-[#FFF3E6]/10 hover:underline transition-smooth text-[#FFF3E6] font-medium">
        <Home size={14} />
        <span>{bucket}</span>
      </button>
      {parts.map((part, i) => {
        const path = parts.slice(0, i + 1).join('/') + '/';
        const isLast = i === parts.length - 1;
        return (
          <span key={path} className="flex items-center gap-1">
            <ChevronRight size={14} className="text-[#FFF3E6]/40" />
            <button onClick={() => onNavigate(path)}
              className={`px-2 py-1 rounded-lg transition-smooth ${isLast
                ? 'font-semibold text-[#FFF3E6]'
                : 'text-[#FFF3E6]/70 hover:bg-[#FFF3E6]/10 hover:text-[#FFF3E6] hover:underline'
              }`}>
              {part}
            </button>
          </span>
        );
      })}
    </nav>
  );
}
