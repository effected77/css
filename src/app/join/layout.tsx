import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Join the Team | CSSC - Computer Science Students Club',
  description: 'Apply to become an active member of the Computer Science Students Club at the University of Saida Dr. Moulay Tahar.',
};

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
