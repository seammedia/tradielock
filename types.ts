export interface Tradie {
  id: string;
  name: string;
  pin: string;
  business_name: string;
  trade: string;
  email?: string;
  phone?: string;
  location?: string;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  category: string;
  suburb: string;
  state: string;
  description: string;
  urgency: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  full_address: string;
  job_notes?: string;
  price_cents: number;
  is_sold: boolean;
  sold_to_tradie_id?: string;
  sold_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Purchase {
  id: string;
  tradie_id: string;
  lead_id: string;
  amount_cents: number;
  status: string;
  purchased_at: string;
  lead?: Lead;
}
