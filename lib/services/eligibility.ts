import { and, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { ensureSeeded } from '@/lib/db/seed'
import { donorEligibilityReviews, donorProfiles } from '@/lib/db/schema'
import { DONOR_WORKSPACE_ID } from '@/lib/services/donor'
import { normalizeText } from '@/lib/services/validation'

const HOSPITAL_WORKSPACE_USER_ID = 'hospital-workspace'

export type DonorEligibilityReviewDTO = {
  id: string
  donorName: string
  donorBloodGroup: string
  lastDonationDate: string | null
  currentlyWell: boolean
  recentIllnessOrMedication: string
  donorNotes: string
  status: 'Pending review' | 'Approved' | 'Needs follow-up'
  reviewerNote: string
  reviewedBy: string
  reviewedAt: string | null
  updatedAt: string
}

function toReviewDTO(review: typeof donorEligibilityReviews.$inferSelect): DonorEligibilityReviewDTO {
  return {
    id: review.id,
    donorName: review.donorName,
    donorBloodGroup: review.donorBloodGroup,
    lastDonationDate: review.lastDonationDate,
    currentlyWell: review.currentlyWell,
    recentIllnessOrMedication: review.recentIllnessOrMedication,
    donorNotes: review.donorNotes,
    status: review.status as DonorEligibilityReviewDTO['status'],
    reviewerNote: review.reviewerNote,
    reviewedBy: review.reviewedBy,
    reviewedAt: review.reviewedAt?.toISOString() ?? null,
    updatedAt: review.updatedAt.toISOString(),
  }
}

export async function getDonorEligibilityReviewService() {
  await ensureSeeded()
  const [review] = await db
    .select()
    .from(donorEligibilityReviews)
    .where(eq(donorEligibilityReviews.donorId, DONOR_WORKSPACE_ID))
    .limit(1)
  return review ? toReviewDTO(review) : null
}

export async function submitDonorEligibilityReviewService(input: {
  lastDonationDate: unknown
  currentlyWell: unknown
  recentIllnessOrMedication: unknown
  donorNotes: unknown
}) {
  const lastDonationDate = normalizeText(input.lastDonationDate, 10)
  if (lastDonationDate && !/^\d{4}-\d{2}-\d{2}$/.test(lastDonationDate)) {
    return { ok: false as const, message: 'Enter a valid last-donation date.' }
  }
  if (lastDonationDate && new Date(`${lastDonationDate}T00:00:00`) > new Date()) {
    return { ok: false as const, message: 'Last donation date cannot be in the future.' }
  }
  if (typeof input.currentlyWell !== 'boolean') {
    return { ok: false as const, message: 'Select a response for how you are feeling today.' }
  }

  await ensureSeeded()
  const [profile] = await db
    .select({ name: donorProfiles.name, bloodGroup: donorProfiles.bloodGroup })
    .from(donorProfiles)
    .where(eq(donorProfiles.donorId, DONOR_WORKSPACE_ID))
    .limit(1)

  try {
    const [saved] = await db
      .insert(donorEligibilityReviews)
      .values({
        donorId: DONOR_WORKSPACE_ID,
        donorName: profile?.name ?? 'Donor',
        donorBloodGroup: profile?.bloodGroup ?? '',
        lastDonationDate: lastDonationDate || null,
        currentlyWell: input.currentlyWell,
        recentIllnessOrMedication: normalizeText(input.recentIllnessOrMedication, 500),
        donorNotes: normalizeText(input.donorNotes, 1000),
        status: 'Pending review',
        reviewerNote: '',
        reviewedBy: '',
        reviewedAt: null,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: donorEligibilityReviews.donorId,
        set: {
          donorName: profile?.name ?? 'Donor',
          donorBloodGroup: profile?.bloodGroup ?? '',
          lastDonationDate: lastDonationDate || null,
          currentlyWell: input.currentlyWell,
          recentIllnessOrMedication: normalizeText(input.recentIllnessOrMedication, 500),
          donorNotes: normalizeText(input.donorNotes, 1000),
          status: 'Pending review',
          reviewerNote: '',
          reviewedBy: '',
          reviewedAt: null,
          updatedAt: new Date(),
        },
      })
      .returning()
    return { ok: true as const, review: toReviewDTO(saved) }
  } catch {
    return { ok: false as const, message: 'We could not submit your eligibility information. Please try again.' }
  }
}

export async function getHospitalEligibilityReviewService() {
  await ensureSeeded()
  const [review] = await db
    .select()
    .from(donorEligibilityReviews)
    .where(eq(donorEligibilityReviews.donorId, DONOR_WORKSPACE_ID))
    .limit(1)
  return review ? toReviewDTO(review) : null
}

export async function reviewDonorEligibilityService(input: {
  decision: unknown
  reviewerNote: unknown
}) {
  const decision = typeof input.decision === 'string' ? input.decision : ''
  if (decision !== 'Approved' && decision !== 'Needs follow-up') {
    return { ok: false as const, message: 'Choose a valid review decision.' }
  }

  await ensureSeeded()
  try {
    const [review] = await db
      .update(donorEligibilityReviews)
      .set({
        status: decision,
        reviewerNote: normalizeText(input.reviewerNote, 500),
        reviewedBy: HOSPITAL_WORKSPACE_USER_ID,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(and(
        eq(donorEligibilityReviews.donorId, DONOR_WORKSPACE_ID),
        eq(donorEligibilityReviews.status, 'Pending review'),
      ))
      .returning()

    if (!review) {
      return { ok: false as const, message: 'There is no pending donor submission to review.' }
    }
    return { ok: true as const, review: toReviewDTO(review) }
  } catch {
    return { ok: false as const, message: 'We could not save the hospital review. Please try again.' }
  }
}
