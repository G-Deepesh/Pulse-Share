'use client'

import useSWR from 'swr'
import { BellRing, CalendarDays, ClipboardCheck, Clock3, RefreshCw, ShieldCheck, BookOpen } from 'lucide-react'
import { getDonationHistory } from '@/app/actions/donor-donations'

type EligibilityStatusViewProps = {
  profileName: string
}

function formatDate(value?: string | null) {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date)
}

export default function EligibilityStatusView({ profileName }: EligibilityStatusViewProps) {
  const { data, error, isLoading, isValidating, mutate } = useSWR('donor-eligibility-history', getDonationHistory)
  const lastDonationDate = formatDate(data?.completedDonations[0]?.donationDate)
  const nextAppointmentDate = formatDate(data?.upcomingAppointment?.donationDate)
  const eligibilityCards = [
    {
      label: 'Current Eligibility Status',
      value: 'Center confirmation required',
      note: 'Only donation-center staff can confirm eligibility after screening.',
      icon: ShieldCheck,
      tone: 'green',
    },
    {
      label: 'Most Recent Completed Donation',
      value: isLoading ? 'Loading records…' : error ? 'Unavailable' : lastDonationDate ?? 'No completed donations recorded',
      note: error ? 'Donation history could not be loaded.' : 'From your saved donor donation history.',
      icon: CalendarDays,
      tone: 'blue',
    },
    {
      label: 'Next Scheduled Appointment',
      value: isLoading ? 'Loading records…' : error ? 'Unavailable' : nextAppointmentDate ?? 'No appointment scheduled',
      note: 'An appointment is not confirmation of eligibility to donate.',
      icon: Clock3,
      tone: 'amber',
    },
    {
      label: 'Eligibility Guidelines',
      value: 'Center-specific',
      note: 'Requirements and donation intervals vary by location and donation type.',
      icon: BookOpen,
      tone: 'red',
    },
  ]

  return (
    <section className="pulse-overview" aria-labelledby="eligibility-status-title">
      <header className="pulse-overview-heading">
        <div>
          <p className="pulse-kicker"><span className="pulse-kicker-dot" /> DONOR SERVICES · ELIGIBILITY</p>
          <h1 id="eligibility-status-title">Eligibility Status</h1>
          <p className="pulse-intro">Review your saved donation history and confirm personal eligibility with your donation center.</p>
        </div>
        <span className="pulse-ai-chip"><ShieldCheck aria-hidden="true" /> {profileName}</span>
      </header>

      <div className="pulse-demo-note" role="note"><span className="pulse-demo-badge">Important</span> This dashboard does not determine medical eligibility. Staff must screen and confirm your status at each visit.</div>

      <section className="pulse-metric-grid" aria-label="Eligibility overview">
        {eligibilityCards.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="pulse-metric-card" key={label}>
            <div className="pulse-metric-top"><span>{label}</span><span className={`pulse-metric-icon ${tone}`}><Icon aria-hidden="true" /></span></div>
            <strong className="pulse-metric-value">{value}</strong>
            <div className="pulse-metric-foot"><span>{note}</span></div>
          </article>
        ))}
      </section>

      <div className="pulse-insight-grid">
        <section className="pulse-panel" aria-labelledby="health-declaration-title">
          <div className="pulse-section-heading">
            <div><p className="pulse-kicker">BEFORE EACH VISIT</p><h2 id="health-declaration-title">Health Declaration</h2><p>Complete the current screening process provided by your donation center.</p></div>
          </div>
          <div className="pulse-match-callout"><ClipboardCheck aria-hidden="true" /><span><strong>Share health changes with staff</strong><small>Answer screening questions accurately and discuss any health concerns directly with the donation-center team.</small></span></div>
        </section>

        <section className="pulse-panel" aria-labelledby="eligibility-notifications-title">
          <div className="pulse-section-heading">
            <div><p className="pulse-kicker">STAY INFORMED</p><h2 id="eligibility-notifications-title">Eligibility Notifications</h2><p>Check with your center for status updates and reminder options.</p></div>
          </div>
          <div className="pulse-match-callout"><BellRing aria-hidden="true" /><span><strong>No live notifications are connected</strong><small>This dashboard does not send screening or eligibility alerts. Contact your donation center for current updates.</small></span></div>
          <button className="pulse-secondary-link" type="button" onClick={() => void mutate()} disabled={isValidating} aria-label="Refresh donation history">
            <RefreshCw aria-hidden="true" /> {isValidating ? 'Refreshing records…' : 'Refresh donation history'}
          </button>
        </section>
      </div>
    </section>
  )
}
