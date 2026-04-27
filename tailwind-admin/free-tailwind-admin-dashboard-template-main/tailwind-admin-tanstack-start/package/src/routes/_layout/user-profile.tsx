import { createFileRoute } from '@tanstack/react-router'
import UserProfile from '@/components/pages/user-profile'

export const Route = createFileRoute('/_layout/user-profile')({
  component: RouteComponent,
})

function RouteComponent() {
  return(
    <UserProfile/>
  )
}
