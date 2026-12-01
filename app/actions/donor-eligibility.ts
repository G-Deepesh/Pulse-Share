'use server'

import { revalidatePath } from 'next/cache'
import { getDonorEligibilityReviewService, submitDonorEligibilityReviewService } from '@/lib/services/eligibility'

export async function getDonorEligibilityReview() {
  return getDonorEligibilityReviewService()
}

export async function submitDonorEligibilityReview(input: {
  lastDonationDate: unknown
  currentlyWell: unknown
  recentIllnessOrMedication: unknown
  donorNotes: unknown
}) {
  const result = await submitDonorEligibilityReviewService(input)
  if (result.ok) revalidatePath('/')
  return result
}
