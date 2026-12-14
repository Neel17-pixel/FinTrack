import { Leaf } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A] text-white shadow-sm">
            <Leaf className="h-6 w-6" />
          </div>
          <span className="mt-3 text-xl font-bold tracking-tight text-[#111827]">FinTrack</span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#111827]">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-[#64748B]">{subtitle}</p>}
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-card sm:p-8">
          {children}
        </div>

        {footer && <div className="mt-6 text-center text-sm text-[#64748B]">{footer}</div>}
      </div>
    </div>
  );
}
