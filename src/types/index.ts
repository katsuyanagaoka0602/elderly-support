export type UserRole = 'admin' | 'staff' | 'family'

export type CareLevel =
  | 'support1' | 'support2'
  | 'care1' | 'care2' | 'care3' | 'care4' | 'care5'

export type ClientStatus = 'active' | 'suspended' | 'discharged'

export type ScheduleStatus = 'scheduled' | 'completed' | 'cancelled' | 'missed'

export type InvoiceStatus = 'draft' | 'issued' | 'paid' | 'overdue'

export type NotificationType =
  | 'visit_complete' | 'visit_reminder' | 'emergency' | 'invoice_issued' | 'system'

export type EmergencySeverity = 'low' | 'medium' | 'high' | 'critical'

export interface User {
  id: string
  role: UserRole
  name: string
  name_kana?: string
  phone?: string
  line_user_id?: string
  avatar_url?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Client {
  id: string
  name: string
  name_kana?: string
  birth_date: string
  gender?: 'male' | 'female' | 'other'
  postal_code?: string
  prefecture: string
  city: string
  address_line?: string
  phone?: string
  care_level?: CareLevel
  care_manager_name?: string
  care_manager_phone?: string
  medical_notes?: string
  medications?: string
  allergy_notes?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  service_start_date?: string
  status: ClientStatus
  photo_url?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface FamilyMember {
  id: string
  client_id: string
  user_id?: string
  name: string
  name_kana?: string
  relationship: string
  phone?: string
  email?: string
  line_user_id?: string
  is_primary: boolean
  notify_visit: boolean
  notify_emergency: boolean
  created_at: string
  updated_at: string
}

export interface StaffAssignment {
  id: string
  staff_id: string
  client_id: string
  is_primary: boolean
  assigned_at: string
}

export interface VisitRecord {
  id: string
  client_id: string
  staff_id: string
  schedule_id?: string
  visited_at: string
  ended_at?: string
  duration_minutes?: number
  health_condition?: 'good' | 'normal' | 'poor' | 'emergency'
  body_temperature?: number
  blood_pressure_s?: number
  blood_pressure_d?: number
  pulse?: number
  services_provided?: string[]
  meal_condition?: string
  sleep_condition?: string
  notes?: string
  photo_urls?: string[]
  is_billed: boolean
  created_at: string
  updated_at: string
}

export interface Schedule {
  id: string
  client_id: string
  staff_id?: string
  scheduled_at: string
  duration_minutes: number
  service_type: string
  status: ScheduleStatus
  recurrence_rule?: string
  parent_schedule_id?: string
  notes?: string
  remind_before_minutes?: number
  created_at: string
  updated_at: string
}

export interface Invoice {
  id: string
  client_id: string
  billing_month: string
  subtotal: number
  tax_amount: number
  total_amount: number
  status: InvoiceStatus
  issued_at?: string
  due_date?: string
  paid_at?: string
  pdf_url?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface InvoiceItem {
  id: string
  invoice_id: string
  visit_record_id?: string
  service_name: string
  quantity: number
  unit_price: number
  amount: number
}

export interface Notification {
  id: string
  recipient_id: string
  client_id?: string
  type: NotificationType
  channel: 'line' | 'email' | 'push'
  title?: string
  message: string
  status: 'pending' | 'sent' | 'failed' | 'read'
  sent_at?: string
  read_at?: string
  error_msg?: string
  created_at: string
}

export interface EmergencyLog {
  id: string
  client_id: string
  reporter_id: string
  severity: EmergencySeverity
  description: string
  actions_taken?: string
  occurred_at: string
  resolved_at?: string
  is_resolved: boolean
  notified_at?: string
  created_at: string
}
