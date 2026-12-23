import type { Metadata } from 'next';
import { AgentDemo } from '@/components/AgentDemo';
import './page.css';

export const metadata: Metadata = {
  title: 'Agent Tab Bar',
  robots: { index: false, follow: false },
};

export default function AgentPage() {
  return <AgentDemo />;
}
