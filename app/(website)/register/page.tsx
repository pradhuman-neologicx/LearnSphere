import { AuthForm } from '@/features/website/components/auth-form'

export default async function WebsiteRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>
}) {
  const { role } = await searchParams
  const initialRole = role === 'instructor' ? 'instructor' : 'student'
  return <AuthForm mode="register" initialRole={initialRole} />
}
