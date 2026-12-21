'use client'

import Link from 'next/link'
import { Input } from '@/components/ui/input'

type AuthMode = 'login' | 'register' | 'forgot-password' | 'reset-password'

export function AuthFields({
  mode,
  effectiveRole,
}: {
  mode: AuthMode
  effectiveRole: 'student' | 'instructor'
}) {
  return (
    <>
      {mode !== 'reset-password' ? (
        <div>
          <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold">
            Email Address
          </label>
          <Input
            key={`email-${effectiveRole}`}
            id="auth-email"
            name="email"
            type="email"
            defaultValue={
              mode === 'login'
                ? effectiveRole === 'instructor'
                  ? 'nadia.rahman@learnsphere.edu'
                  : 'alex.morgan@learnsphere.edu'
                : ''
            }
            placeholder="you@example.com"
            required
          />
        </div>
      ) : (
        <div>
          <label htmlFor="auth-token" className="mb-1.5 block text-xs font-semibold">
            Reset Code
          </label>
          <Input
            id="auth-token"
            name="token"
            defaultValue="LS-RESET-9482"
            required
          />
        </div>
      )}

      {(mode === 'login' || mode === 'register') && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="auth-password" className="text-xs font-semibold">
              Password
            </label>
            {mode === 'login' ? (
              <Link
                href="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot password?
              </Link>
            ) : null}
          </div>
          <Input
            id="auth-password"
            name="password"
            type="password"
            defaultValue={mode === 'login' ? 'learnsphere123' : ''}
            minLength={8}
            placeholder="At least 8 characters"
            required
          />
        </div>
      )}

      {mode === 'reset-password' ? (
        <>
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold">
              New Password
            </label>
            <Input
              id="new-password"
              name="newPassword"
              type="password"
              minLength={8}
              placeholder="At least 8 characters"
              required
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-xs font-semibold">
              Confirm New Password
            </label>
            <Input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              minLength={8}
              placeholder="Repeat new password"
              required
            />
          </div>
        </>
      ) : null}
    </>
  )
}
