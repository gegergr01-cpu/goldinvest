'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminSidebarNav({ links }: { links: { href: string, label: string, icon?: React.ReactNode }[] }) {
  const pathname = usePathname();
  
  return (
    <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
      {links.map((link) => {
         const isActive = link.href === '/admin' 
            ? pathname === '/admin'
            : pathname.startsWith(link.href);
         
         return (
           <Link 
             key={link.href}
             href={link.href}
             className={`flex items-center px-3 py-2 text-[13.5px] rounded-xl transition-colors ${
               isActive 
                 ? 'bg-[#E3CFA9] text-[#231E16] font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]' 
                 : 'text-[#4A3F2E] font-medium hover:bg-[#EFE5D1] hover:text-[#231E16]'
             }`}
           >
             <span className="truncate">{link.label}</span>
           </Link>
         );
      })}
    </nav>
  );
}
