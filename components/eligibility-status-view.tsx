'use client'

import { useState, type FormEvent } from 'react'
import useSWR from 'swr'
import { BadgeCheck, BellRing, CalendarDays, ClipboardCheck, Clock3, RefreshCw, ShieldCheck, BookOpen } from 'lucide-react'
import { getDonationHistory } from '@/app/actions/donor-donations'
import { getDonorEligibilityReview, submitDonorEligibilityReview } from '@/app/actions/donor-eligibility'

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
  const { data: review, mutate: mutateReview } = useSWR('donor-eligibility-review', getDonorEligibilityReview)
  const [savingReview, setSavingReview] = useState(false)
  const [reviewMessage, setReviewMessage] = useState('')
  const lastDonationDate = formatDate(data?.completedDonations[0]?.donationDate)
  const nextAppointmentDate = formatDate(data?.upcomingAppointment?.donationDate)
  const eligibilityLabel = review?.status === 'Approved'
    ? 'Eligibility approved'
    : review?.status === 'Needs follow-up'
      ? 'Hospital follow-up requested'
      : review?.status === 'Pending review'
        ? 'Awaiting hospital confirmation'
        : 'Not submitted'
  const eligibilityNote = review?.status === 'Approved'
    ? 'Your submitted information was reviewed by hospital staff. Follow the center’s screening steps before donating.'
    : review?.status === 'Needs follow-up'
      ? review.reviewerNote || 'Contact the hospital team for next steps.'
      : review?.status === 'Pending review'
        ? 'Your information is with the hospital for review.'
        : 'Submit your health declaration for hospital review.'
  const eligibilityCards = [
    {
      label: 'Current Eligibility Status',
      value: eligibilityLabel,
      note: eligibilityNote,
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

  async function handleSubmitEligibility(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSavingReview(true)
    setReviewMessage('')
    const form = event.currentTarget
    const formData = new FormData(form)
    const currentlyWell = formData.get('currentlyWell')
    try {
      const result = await submitDonorEligibilityReview({
        lastDonationDate: formData.get('lastDonationDate'),
        currentlyWell: currentlyWell === 'yes' ? true : currentlyWell === 'no' ? false : null,
        recentIllnessOrMedication: formData.get('recentIllnessOrMedication'),
        donorNotes: formData.get('donorNotes'),
      })
      if (!result.ok) throw new Error(result.message)
      form.reset()
      await mutateReview(result.review)
      setReviewMessage('Submitted. Your eligibility status is waiting for hospital confirmation.')
    } catch (error) {
      setReviewMessage(error instanceof Error ? error.message : 'Unable to submit your information. Please try again.')
    } finally {
      setSavingReview(false)
    }
  }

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
        <section className="pulse-panel eligibility-declaration-panel" aria-labelledby="health-declaration-title">
          <div className="pulse-section-heading">
            <div><p className="pulse-kicker">DONOR SUBMISSION</p><h2 id="health-declaration-title">Health declaration</h2><p>Share your information with the hospital and wait for their review.</p></div>
            {review?.status === 'Approved' && <span className="eligibility-approved-badge"><BadgeCheck aria-hidden="true" /> Approved</span>}
          </div>
          {review && <div className={`eligibility-review-status ${review.status === 'Approved' ? 'approved' : review.status === 'Needs follow-up' ? 'follow-up' : 'pending'}`} role="status">
            <ShieldCheck aria-hidden="true" />
            <span><strong>{eligibilityLabel}</strong><small>{review.reviewerNote || eligibilityNote}{review.reviewedBy && ` · Reviewed by ${review.reviewedBy === 'hospital-workspace' ? 'hospital team' : review.reviewedBy}`}</small></span>
          </div>}
          <form className="eligibility-declaration-form" onSubmit={handleSubmitEligibility}>
            <label className="eligibility-form-field" htmlFor="eligibility-last-donation">Last donation date <span>if known</span><input id="eligibility-last-donation" name="lastDonationDate" type="date" max={new Date().toISOString().slice(0, 10)} defaultValue={review?.lastDonationDate ?? ''} /></label>
            <fieldset className="eligibility-wellness-fieldset">
              <legend>Are you feeling well today?</legend>
              <label><input type="radio" name="currentlyWell" value="yes" required defaultChecked={review?.currentlyWell === true} /> Yes</label>
              <label><input type="radio" name="currentlyWell" value="no" required defaultChecked={review?.currentlyWell === false && review !== null && review !== undefined} /> No</label>
            </fieldset>
            <label className="eligibility-form-field" htmlFor="eligibility-health-changes">Recent illness or medication <span>optional</span><textarea id="eligibility-health-changes" name="recentIllnessOrMedication" rows={3} maxLength={500} defaultValue={review?.recentIllnessOrMedication ?? ''} placeholder="Share anything you want the hospital team to review" /></label>
            <label className="eligibility-form-field" htmlFor="eligibility-donor-notes">Additional information <span>optional</span><textarea id="eligibility-donor-notes" name="donorNotes" rows={3} maxLength={1000} defaultValue={review?.donorNotes ?? ''} placeholder="Add context for the hospital reviewer" /></label>
            <div className="eligibility-form-footer"><p role="status" aria-live="polite">{reviewMessage}</p><button className="eligibility-submit-button" type="submit" disabled={savingReview}>{savingReview ? 'Submitting…' : review?.status === 'Pending review' ? 'Update submission' : 'Submit for hospital review'}</button></div>
          </form>
          <p className="eligibility-clinical-note"><ClipboardCheck aria-hidden="true" /> This self-reported information is not a medical screening. Hospital approval records a staff review; follow the donation center&apos;s in-person screening and guidance before donating.</p>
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
