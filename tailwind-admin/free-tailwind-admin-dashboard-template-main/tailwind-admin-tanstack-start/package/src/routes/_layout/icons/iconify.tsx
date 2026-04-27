import { createFileRoute } from '@tanstack/react-router'
import IconifyIcon from 'src/components/icons/IconifyIcon';

export const Route = createFileRoute('/_layout/icons/iconify')({
  component: RouteComponent,
})



function RouteComponent() {
  return (
    <IconifyIcon/>
  )
}
