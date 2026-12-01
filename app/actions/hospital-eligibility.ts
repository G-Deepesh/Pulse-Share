'use server'

import { revalidatePath } from 'next/cache'
import { getHospitalEligibilityReviewService, reviewDonorEligibilityService } from '@/lib/services/eligibility'

export async function getHospitalEligibilityReview() {
  return getHospitalEligibilityReviewService()
}

export async function reviewDonorEligibility(input: { decision: unknown; reviewerNote: unknown }) {
  const result = await reviewDonorEligibilityService(input)
  if (result.ok) revalidatePath('/')
  return result
}
