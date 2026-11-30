import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'CSSC Live Quiz Challenge',
  description: 'Live synchronized quiz competition by Computer Science Students Club.',
};

export default function QuizLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#08121d] text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-900 font-body">
      {children}
    </div>
  );
}
