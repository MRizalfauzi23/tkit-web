import { createFileRoute } from '@tanstack/react-router'
import NotesApp from '@/components/apps/notes';


export const Route = createFileRoute('/_layout/apps/notes')({
  component: RouteComponent,
})




function RouteComponent() {
   return (
    <>

     
      <NotesApp />
    </>
  );
}
