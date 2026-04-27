import { createFileRoute } from '@tanstack/react-router'
import TicketsApp from '@/components/apps/tickets';

export const Route = createFileRoute('/_layout/apps/tickets/')({
  component: TicketsApp,
})
