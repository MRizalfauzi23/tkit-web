import { createFileRoute } from '@tanstack/react-router'
import Register from '@/components/authentication/auth2/Register'

export const Route = createFileRoute('/auth/register')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <Register/>
  )
}
