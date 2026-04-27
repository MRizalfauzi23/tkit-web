import { createFileRoute } from '@tanstack/react-router'
import CreateTicketForm from '@/components/apps/tickets/CreateTicketForm';


export const Route = createFileRoute('/_layout/apps/tickets/create')({
  component: RouteComponent,
})



function RouteComponent() {
  return (
    <>


      <CreateTicketForm />

    </>
  );
}
