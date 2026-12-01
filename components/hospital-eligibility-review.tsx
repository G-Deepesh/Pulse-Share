'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { BadgeCheck, Check, ClipboardCheck, LoaderCircle, RefreshCw, TriangleAlert } from 'lucide-react'
import { getHospitalEligibilityReview, reviewDonorEligibility } from '@/app/actions/hospital-eligibility'

function displayDate(value: string | null) {
  if (!value) return 'Not provided'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { dateStyle: 'medium' })
}

export default function HospitalEligibilityReview() {
  const { data: review, error, isLoading, isValidating, mutate } = useSWR('hospital-donor-eligibility-review', getHospitalEligibilityReview)
  const [reviewerNote, setReviewerNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  async function submitDecision(decision: 'Approved' | 'Needs follow-up') {
    setSaving(true)
    setMessage('')
    try {
      const result = await reviewDonorEligibility({ decision, reviewerNote })
      if (!result.ok) throw new Error(result.message)
      await mutate(result.review)
      setMessage(decision === 'Approved' ? 'Donor eligibility review approved.' : 'Follow-up requested from the donor.')
    } catch (reviewError) {
      setMessage(reviewError instanceof Error ? reviewError.message : 'Review could not be saved. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="hospital-matching-section eligibility-hospital-section" aria-labelledby="hospital-eligibility-title">
      <div className="pulse-section-heading">
        <div>
          <p className="pulse-kicker">DONOR REVIEW</p>
          <h2 id="hospital-eligibility-title">Eligibility approval</h2>
          <p>Review the donor&apos;s self-reported information and record a hospital decision.</p>
        </div>
        <button className="hospital-matching-refresh" type="button" onClick={() => void mutate()} disabled={isValidating} aria-label="Refresh donor eligibility review">
          <RefreshCw aria-hidden="true" /> {isValidating ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
      {isLoading ? (
        <div className="hospital-matching-loading" role="status"><LoaderCircle aria-hidden="true" /> Loading donor submission…</div>
      ) : error ? (
        <div className="hospital-matching-error" role="alert">Donor eligibility information could not be loaded. Refresh to try again.</div>
      ) : !review ? (
        <div className="hospital-matching-empty"><ClipboardCheck aria-hidden="true" /><div><strong>No donor submission yet</strong><p>A donor&apos;s completed health declaration will appear here for review.</p></div></div>
      ) : (
        <div className="eligibility-review-card">
          <div className="eligibility-review-card-heading">
            <div><span className="eligibility-review-avatar" aria-hidden="true">{review.donorName.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase() || 'D'}</span><div><h3>{review.donorName}</h3><p>{review.donorBloodGroup || 'Blood group not provided'} · submitted {new Date(review.updatedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</p></div></div>
            <span className={`hospital-request-status hospital-request-status-${review.status.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}>{review.status}</span>
          </div>
          <dl className="eligibility-review-details">
            <div><dt>Last donation date</dt><dd>{displayDate(review.lastDonationDate)}</dd></div>
            <div><dt>Feeling well today</dt><dd>{review.currentlyWell ? 'Yes' : 'No'}</dd></div>
            <div><dt>Recent illness or medication</dt><dd>{review.recentIllnessOrMedication || 'Not provided'}</dd></div>
            <div><dt>Additional information</dt><dd>{review.donorNotes || 'Not provided'}</dd></div>
          </dl>
          {review.reviewerNote && <p className="eligibility-reviewer-note"><strong>Hospital note:</strong> {review.reviewerNote}</p>}
          {review.status === 'Pending review' ? (
            <div className="eligibility-hospital-actions">
              <label className="eligibility-form-field" htmlFor="eligibility-reviewer-note">Reviewer note <span>optional</span><textarea id="eligibility-reviewer-note" rows={2} maxLength={500} value={reviewerNote} onChange={(event) => setReviewerNote(event.target.value)} placeholder="Add a note for the donor" /></label>
              <div className="eligibility-decision-buttons">
                <button className="eligibility-follow-up-button" type="button" onClick={() => void submitDecision('Needs follow-up')} disabled={saving}><TriangleAlert aria-hidden="true" /> Request follow-up</button>
                <button className="eligibility-approve-button" type="button" onClick={() => void submitDecision('Approved')} disabled={saving}><Check aria-hidden="true" /> {saving ? 'Saving…' : 'Approve eligibility'}</button>
              </div>
            </div>
          ) : (
            <div className={`eligibility-final-decision ${review.status === 'Approved' ? 'approved' : 'follow-up'}`} role="status"><BadgeCheck aria-hidden="true" /><span>{review.status === 'Approved' ? 'Hospital review approved' : 'Hospital follow-up requested'}{review.reviewedAt && ` · ${new Date(review.reviewedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}`}</span></div>
          )}
          <p className="eligibility-clinical-note"><TriangleAlert aria-hidden="true" /> This records the hospital&apos;s review of the donor&apos;s declaration; it does not replace in-person clinical screening or center-specific donation protocols.</p>
        </div>
      )}
      {message && <p className="hospital-matching-feedback" role="status" aria-live="polite">{message}</p>}
    </section>
  )
}
