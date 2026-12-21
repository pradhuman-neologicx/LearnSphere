'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { websiteService } from '@/lib/api/services'

export function ContactForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    setBusy(true)
    setError('')
    setReference('')

    try {
      const res = await websiteService.submitContactEnquiry({
        name: String(formData.get('name') ?? ''),
        email: String(formData.get('email') ?? ''),
        phone: String(formData.get('phone') ?? ''),
        organization: String(formData.get('organization') ?? ''),
        message: String(formData.get('message') ?? ''),
      })
      setReference(res.data.reference)
      form.reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send your enquiry.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      <h2 className="text-xl font-bold text-foreground">Send us an enquiry</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Share your questions about courses, institutional demos, or LMS partnerships.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold">
              Full Name *
            </label>
            <Input id="contact-name" name="name" placeholder="Alex Morgan" required />
          </div>
          <div>
            <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold">
              Email Address *
            </label>
            <Input
              id="contact-email"
              name="email"
              type="email"
              placeholder="alex@institution.edu"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-phone" className="mb-1.5 block text-xs font-semibold">
              Phone Number
            </label>
            <Input id="contact-phone" name="phone" type="tel" placeholder="+1 (555) 234-8910" />
          </div>
          <div>
            <label htmlFor="contact-org" className="mb-1.5 block text-xs font-semibold">
              Institution / Organization
            </label>
            <Input id="contact-org" name="organization" placeholder="Horizon Academy" />
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold">
            Enquiry Details *
          </label>
          <Textarea
            id="contact-message"
            name="message"
            placeholder="Tell us about your learning goals, cohort size, or demo request…"
            required
          />
        </div>

        {error ? (
          <p className="rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs font-medium text-destructive-text">
            {error}
          </p>
        ) : null}

        {reference ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border border-success-border bg-success-soft p-3.5 text-xs text-success-text"
            role="status"
          >
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-semibold">Enquiry received!</p>
              <p className="mt-0.5">
                Demo reference ID: <span className="font-mono font-bold">{reference}</span>. Our
                team will respond shortly.
              </p>
            </div>
          </div>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy ? 'Submitting enquiry…' : 'Submit Enquiry'}
          <ArrowRight className="size-4" />
        </button>
      </form>
    </Card>
  )
}
