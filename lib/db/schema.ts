import { sql } from 'drizzle-orm'
import {
  boolean,
  check,
  date,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core'

export const hospitalAlertPreferences = pgTable(
  'hospital_alert_preferences',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id').notNull().default('hospital-workspace'),
    alertType: text('alert_type').notNull(),
    enabled: boolean('enabled').notNull().default(false),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'hospital_alert_preferences_alert_type_check',
      sql`${table.alertType} in ('nearby_donors', 'nearby_blood_banks')`,
    ),
    unique('hospital_alert_preferences_user_alert_unique').on(table.userId, table.alertType),
  ],
)

export const hospitalDeliveryTracking = pgTable(
  'hospital_delivery_tracking',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id').notNull().default('hospital-workspace'),
    requestId: uuid('request_id').notNull(),
    deliveryStatus: text('delivery_status').notNull().default('Pending'),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'hospital_delivery_tracking_status_check',
      sql`${table.deliveryStatus} in ('Pending', 'Approved', 'Allocated', 'Dispatched', 'Received', 'Completed', 'Cancelled')`,
    ),
    unique('hospital_delivery_tracking_user_request_unique').on(table.userId, table.requestId),
  ],
)

export const donorRequestResponses = pgTable(
  'donor_request_responses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    donorId: text('donor_id').notNull().default('donor-workspace'),
    requestId: uuid('request_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [unique('donor_request_responses_donor_request_unique').on(table.donorId, table.requestId)],
)

export const hospitalBloodRequests = pgTable(
  'hospital_blood_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id').notNull().default('hospital-workspace'),
    bloodGroup: text('blood_group').notNull(),
    bloodComponent: text('blood_component').notNull(),
    requiredUnits: integer('required_units').notNull(),
    requiredAt: timestamp('required_at', { withTimezone: true, mode: 'date' }).notNull(),
    priority: text('priority').notNull(),
    status: text('status').notNull().default('Submitted'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'hospital_blood_requests_blood_group_check',
      sql`${table.bloodGroup} in ('A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−')`,
    ),
    check(
      'hospital_blood_requests_blood_component_check',
      sql`${table.bloodComponent} in ('Whole blood', 'Red blood cells', 'Platelets', 'Plasma', 'Cryoprecipitate')`,
    ),
    check(
      'hospital_blood_requests_required_units_check',
      sql`${table.requiredUnits} between 1 and 10000`,
    ),
    check(
      'hospital_blood_requests_priority_check',
      sql`${table.priority} in ('Routine', 'Urgent', 'Emergency')`,
    ),
  ],
)

export const donorProfiles = pgTable(
  'donor_profiles',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    donorId: text('donor_id').notNull().unique().default('donor-workspace'),
    name: text('name').notNull().default('Alex Morgan'),
    dateOfBirth: text('date_of_birth').notNull().default(''),
    bloodGroup: text('blood_group').notNull().default(''),
    email: text('email').notNull().default(''),
    phone: text('phone').notNull().default(''),
    address: text('address').notNull().default(''),
    city: text('city').notNull().default(''),
    state: text('state').notNull().default(''),
    postalCode: text('postal_code').notNull().default(''),
    aadhaarLast4: text('aadhaar_last4').notNull().default(''),
    aadhaarStatus: text('aadhaar_status').notNull().default('Not verified'),
    availability: text('availability').notNull().default('available'),
    photoDataUrl: text('photo_data_url').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'donor_profiles_availability_check',
      sql`${table.availability} in ('available', 'unavailable')`,
    ),
    check(
      'donor_profiles_aadhaar_status_check',
      sql`${table.aadhaarStatus} in ('Not verified', 'Format accepted', 'Verified')`,
    ),
  ],
)

export const donorEligibilityReviews = pgTable(
  'donor_eligibility_reviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    donorId: text('donor_id').notNull().unique().default('donor-workspace'),
    donorName: text('donor_name').notNull().default(''),
    donorBloodGroup: text('donor_blood_group').notNull().default(''),
    lastDonationDate: date('last_donation_date', { mode: 'string' }),
    currentlyWell: boolean('currently_well').notNull().default(false),
    recentIllnessOrMedication: text('recent_illness_or_medication').notNull().default(''),
    donorNotes: text('donor_notes').notNull().default(''),
    status: text('status').notNull().default('Pending review'),
    reviewerNote: text('reviewer_note').notNull().default(''),
    reviewedBy: text('reviewed_by').notNull().default(''),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true, mode: 'date' }),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'donor_eligibility_reviews_status_check',
      sql`${table.status} in ('Pending review', 'Approved', 'Needs follow-up')`,
    ),
  ],
)

export const donorNotificationPreferences = pgTable('donor_notification_preferences', {
  id: uuid('id').defaultRandom().primaryKey(),
  donorId: text('donor_id').notNull().unique().default('donor-workspace'),
  email: boolean('email').notNull().default(true),
  whatsapp: boolean('whatsapp').notNull().default(false),
  inApp: boolean('in_app').notNull().default(true),
  emergency: boolean('emergency').notNull().default(true),
  appointmentReminder: boolean('appointment_reminder').notNull().default(true),
  donationReminder: boolean('donation_reminder').notNull().default(false),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
})

export const donorNotifications = pgTable(
  'donor_notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    donorId: text('donor_id').notNull().default('donor-workspace'),
    title: text('title').notNull(),
    detail: text('detail').notNull(),
    category: text('category').notNull().default('system'),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'donor_notifications_category_check',
      sql`${table.category} in ('appointment', 'emergency', 'reminder', 'system')`,
    ),
  ],
)

export const bloodBanks = pgTable('blood_banks', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  city: text('city').notNull(),
  address: text('address').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  distanceMiles: real('distance_miles').notNull().default(2.1),
  isPrimary: boolean('is_primary').notNull().default(false),
  verified: boolean('verified').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
})

export const donationRecords = pgTable(
  'donation_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    recordCode: text('record_code').notNull(),
    donorId: text('donor_id').notNull().default('donor-workspace'),
    bloodBankId: uuid('blood_bank_id').references(() => bloodBanks.id, { onDelete: 'set null' }),
    centerName: text('center_name').notNull(),
    donationType: text('donation_type').notNull(),
    units: integer('units').notNull().default(1),
    status: text('status').notNull().default('Completed'),
    donationDate: timestamp('donation_date', { withTimezone: true, mode: 'date' }).notNull(),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'donation_records_status_check',
      sql`${table.status} in ('Scheduled', 'Completed', 'Cancelled')`,
    ),
    check(
      'donation_records_units_check',
      sql`${table.units} between 1 and 10`,
    ),
  ],
)

export const bloodInventoryStock = pgTable(
  'blood_inventory_stock',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bloodBankId: uuid('blood_bank_id')
      .notNull()
      .references(() => bloodBanks.id, { onDelete: 'cascade' }),
    bloodGroup: text('blood_group').notNull(),
    bloodComponent: text('blood_component').notNull(),
    units: integer('units').notNull().default(0),
    reserved: integer('reserved').notNull().default(0),
    quarantined: integer('quarantined').notNull().default(0),
    reserveTarget: integer('reserve_target').notNull().default(10),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'blood_inventory_stock_group_check',
      sql`${table.bloodGroup} in ('A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−')`,
    ),
    check(
      'blood_inventory_stock_component_check',
      sql`${table.bloodComponent} in ('Whole blood', 'Red blood cells', 'Platelets', 'Plasma', 'Cryoprecipitate')`,
    ),
    check('blood_inventory_stock_units_check', sql`${table.units} >= 0`),
    check('blood_inventory_stock_reserved_check', sql`${table.reserved} >= 0`),
    check('blood_inventory_stock_quarantined_check', sql`${table.quarantined} >= 0`),
    unique('blood_inventory_stock_bank_group_component_unique').on(
      table.bloodBankId,
      table.bloodGroup,
      table.bloodComponent,
    ),
  ],
)

export const inventoryTransactions = pgTable(
  'inventory_transactions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    bloodBankId: uuid('blood_bank_id')
      .notNull()
      .references(() => bloodBanks.id, { onDelete: 'cascade' }),
    action: text('action').notNull(),
    actionType: text('action_type').notNull(),
    bloodGroup: text('blood_group').notNull(),
    bloodComponent: text('blood_component').notNull(),
    quantity: integer('quantity').notNull(),
    tone: text('tone').notNull().default('neutral'),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check('inventory_transactions_tone_check', sql`${table.tone} in ('positive', 'negative', 'neutral')`),
    check('inventory_transactions_quantity_check', sql`${table.quantity} >= 1`),
  ],
)

export const bloodUnitExpiryRecords = pgTable(
  'blood_unit_expiry_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    unitCode: text('unit_code').notNull().unique(),
    bloodBankId: uuid('blood_bank_id')
      .notNull()
      .references(() => bloodBanks.id, { onDelete: 'cascade' }),
    bloodGroup: text('blood_group').notNull(),
    bloodComponent: text('blood_component').notNull(),
    units: integer('units').notNull(),
    collectionDate: text('collection_date').notNull(),
    expiryDate: text('expiry_date').notNull(),
    storageLocation: text('storage_location').notNull(),
    status: text('status').notNull().default('Active'),
    alertReviewed: boolean('alert_reviewed').notNull().default(false),
    disposalCode: text('disposal_code'),
    disposedDate: text('disposed_date'),
    disposalReason: text('disposal_reason'),
    createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check('blood_unit_expiry_records_status_check', sql`${table.status} in ('Active', 'Disposed')`),
    check('blood_unit_expiry_records_units_check', sql`${table.units} >= 1`),
  ],
)

export const bloodBankReplenishmentActions = pgTable(
  'blood_bank_replenishment_actions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    workspaceId: text('workspace_id').notNull().default('bloodbank-workspace'),
    actionKind: text('action_kind').notNull(),
    targetKey: text('target_key').notNull(),
    bloodGroup: text('blood_group').notNull(),
    units: integer('units').notNull().default(0),
    status: text('status').notNull().default('active'),
    notes: text('notes').notNull().default(''),
    updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
  },
  (table) => [
    check(
      'blood_bank_replenishment_kind_check',
      sql`${table.actionKind} in ('low_stock_review', 'replenishment_draft', 'transfer_request')`,
    ),
    unique('blood_bank_replenishment_workspace_kind_target_unique').on(
      table.workspaceId,
      table.actionKind,
      table.targetKey,
    ),
  ],
)

export const bloodBankInquiries = pgTable('blood_bank_inquiries', {
  id: uuid('id').defaultRandom().primaryKey(),
  hospitalUserId: text('hospital_user_id').notNull().default('hospital-workspace'),
  bloodBankId: uuid('blood_bank_id')
    .notNull()
    .references(() => bloodBanks.id, { onDelete: 'cascade' }),
  bloodGroup: text('blood_group').notNull().default(''),
  message: text('message').notNull(),
  status: text('status').notNull().default('Sent'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
})
