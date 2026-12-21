'use client'

import { useEffect, useState } from 'react'
import { Camera, CheckCircle2, KeyRound, Save } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { studentService } from '@/lib/api/services'
import type { StudentProfile } from '@/lib/api/types'

const AVATAR_COLORS = [
  'var(--avatar-1)',
  'var(--avatar-2)',
  'var(--avatar-3)',
  'var(--avatar-4)',
  'var(--avatar-5)',
]

export function ProfileClient({ initialProfile }: { initialProfile: StudentProfile }) {
  const [profile, setProfile] = useState(initialProfile)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileMessage, setProfileMessage] = useState('')

  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  useEffect(() => {
    studentService
      .getProfile()
      .then((res) => setProfile(res.data))
      .catch(() => {})
  }, [])

  function handleAvatarUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        const res = await studentService.updateProfile({ avatarUrl: reader.result })
        setProfile(res.data)
        setProfileMessage('Profile picture updated for this session.')
      }
    }
    reader.readAsDataURL(file)
  }

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingProfile(true)
    setProfileMessage('')
    try {
      const res = await studentService.updateProfile(profile)
      setProfile(res.data)
      setProfileMessage('Personal details saved successfully.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)
    const currentPassword = String(formData.get('currentPassword') ?? '')
    const newPassword = String(formData.get('newPassword') ?? '')
    const confirmPassword = String(formData.get('confirmPassword') ?? '')

    setPasswordError('')
    setPasswordMessage('')

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    setSavingPassword(true)
    try {
      const res = await studentService.changePassword({ currentPassword, newPassword })
      setPasswordMessage(res.data.message)
      form.reset()
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Unable to update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  const initials = profile.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Account</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Student Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your personal details, avatar, and account security settings.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Personal Info */}
        <Card className="p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center gap-4 border-b border-border pb-6">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="size-16 rounded-2xl object-cover"
              />
            ) : (
              <span
                className="grid size-16 place-items-center rounded-2xl text-lg font-bold text-white"
                style={{ backgroundColor: profile.avatarColor }}
              >
                {initials}
              </span>
            )}

            <div className="flex-1">
              <h2 className="text-lg font-bold text-foreground">{profile.name}</h2>
              <p className="text-xs text-muted-foreground">
                {profile.roleTitle} · Member since {profile.joinedDate}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-foreground hover:bg-muted">
                  <Camera className="size-3.5 text-primary" /> Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarUpload}
                  />
                </label>
                <div className="flex items-center gap-1.5 pl-1">
                  {AVATAR_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={`Select avatar color ${color}`}
                      onClick={() =>
                        setProfile((prev) => ({ ...prev, avatarColor: color, avatarUrl: undefined }))
                      }
                      className="size-5 rounded-full border-2 border-white shadow-xs"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={saveProfile} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-name" className="mb-1.5 block text-xs font-semibold">
                  Full Name
                </label>
                <Input
                  id="prof-name"
                  value={profile.name}
                  onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label htmlFor="prof-email" className="mb-1.5 block text-xs font-semibold">
                  Email Address
                </label>
                <Input
                  id="prof-email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-phone" className="mb-1.5 block text-xs font-semibold">
                  Contact Number
                </label>
                <Input
                  id="prof-phone"
                  value={profile.phone}
                  onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="prof-location" className="mb-1.5 block text-xs font-semibold">
                  Location
                </label>
                <Input
                  id="prof-location"
                  value={profile.location}
                  onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label htmlFor="prof-bio" className="mb-1.5 block text-xs font-semibold">
                Learning Bio
              </label>
              <Textarea
                id="prof-bio"
                value={profile.bio}
                onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
              />
            </div>

            {profileMessage ? (
              <p
                className="flex items-center gap-2 rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success-text"
                role="status"
              >
                <CheckCircle2 className="size-4" /> {profileMessage}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <Save className="size-3.5" /> {savingProfile ? 'Saving…' : 'Save Changes'}
            </button>
          </form>
        </Card>

        {/* Change Password */}
        <Card className="h-fit p-6 lg:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-muted text-primary">
              <KeyRound className="size-4" />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground">Change Password</h2>
              <p className="text-xs text-muted-foreground">Keep your student account secure</p>
            </div>
          </div>

          <form onSubmit={updatePassword} className="mt-5 space-y-4">
            <div>
              <label htmlFor="curr-pass" className="mb-1.5 block text-xs font-semibold">
                Current Password
              </label>
              <Input id="curr-pass" name="currentPassword" type="password" required />
            </div>
            <div>
              <label htmlFor="new-pass" className="mb-1.5 block text-xs font-semibold">
                New Password
              </label>
              <Input id="new-pass" name="newPassword" type="password" minLength={8} required />
            </div>
            <div>
              <label htmlFor="conf-pass" className="mb-1.5 block text-xs font-semibold">
                Confirm New Password
              </label>
              <Input id="conf-pass" name="confirmPassword" type="password" minLength={8} required />
            </div>

            {passwordError ? (
              <p className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-text">
                {passwordError}
              </p>
            ) : null}
            {passwordMessage ? (
              <p className="rounded-xl bg-success-soft px-3.5 py-2.5 text-xs font-semibold text-success-text">
                {passwordMessage}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted"
            >
              {savingPassword ? 'Updating Password…' : 'Update Password'}
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}
