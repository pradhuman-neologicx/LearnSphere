import { redirect } from 'next/navigation'

export default function AdminMastersRedirectPage() {
  redirect('/admin/configuration')
}
