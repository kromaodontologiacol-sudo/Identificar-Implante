import { redirect } from 'next/navigation'

export default function DashboardPage() {
  // Redirect to the main feature: implant identification
  redirect('/dashboard/identificar-implante')
}
