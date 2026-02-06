import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load .env.local
const envPath = resolve(__dirname, '..', '.env.local');
const envContent = readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const match = line.match(/^([^#=]+)=["']?(.+?)["']?\s*$/);
  if (match) env[match[1].trim()] = match[2];
});

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

// First, add a demo tradie
const { data: existingTradie } = await supabase
  .from('tradielock_tradies')
  .select('id')
  .eq('pin', '1234')
  .single();

let tradieId;

if (existingTradie) {
  tradieId = existingTradie.id;
  console.log('Demo tradie already exists, using existing ID.');
} else {
  const { data: newTradie, error } = await supabase
    .from('tradielock_tradies')
    .insert({
      name: 'John Smith',
      pin: '1234',
      business_name: 'Smith Plumbing',
      trade: 'Plumber',
      email: 'john@smithplumbing.com.au',
      phone: '0412 000 111',
      location: 'Sydney, NSW',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating demo tradie:', error.message);
    process.exit(1);
  }
  tradieId = newTradie.id;
  console.log(`Demo tradie created: John Smith (PIN: 1234)`);
}

// Seed leads
const demoLeads = [
  // SOLD leads (greyed out at top)
  {
    category: 'Plumbing',
    suburb: 'Bondi',
    state: 'NSW',
    description: 'Leaking tap in kitchen, needs replacement',
    urgency: 'Urgent',
    customer_name: 'Sarah Mitchell',
    customer_phone: '0412 345 678',
    customer_email: 'sarah.m@gmail.com',
    full_address: '42 Ocean St, Bondi NSW 2026',
    job_notes: 'Available weekdays after 3pm',
    price_cents: 3000,
    is_sold: true,
    sold_to_tradie_id: tradieId,
    sold_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    category: 'Electrical',
    suburb: 'Surry Hills',
    state: 'NSW',
    description: 'Install 3 new power points in living room',
    urgency: 'Standard',
    customer_name: 'James Cooper',
    customer_phone: '0423 456 789',
    customer_email: 'jcooper@outlook.com',
    full_address: '15 Crown St, Surry Hills NSW 2010',
    job_notes: 'Heritage building, may need heritage electrician',
    price_cents: 3000,
    is_sold: true,
    sold_to_tradie_id: tradieId,
    sold_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    category: 'Roofing',
    suburb: 'Paddington',
    state: 'NSW',
    description: 'Gutter replacement on terrace house',
    urgency: 'Standard',
    customer_name: 'Emma Clarke',
    customer_phone: '0434 222 333',
    customer_email: 'emma.clarke@gmail.com',
    full_address: '9 Glenmore Rd, Paddington NSW 2021',
    job_notes: 'Front and side gutters need full replacement',
    price_cents: 3000,
    is_sold: true,
    sold_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  // AVAILABLE leads (with Buy buttons)
  {
    category: 'Plumbing',
    suburb: 'Manly',
    state: 'NSW',
    description: 'Hot water system replacement, 250L electric',
    urgency: 'Urgent',
    customer_name: 'Tom Williams',
    customer_phone: '0434 567 890',
    customer_email: 'tom.w@gmail.com',
    full_address: '8 The Corso, Manly NSW 2095',
    job_notes: 'Currently no hot water. Prefer Rheem or Dux.',
    price_cents: 3000,
    is_sold: false,
  },
  {
    category: 'Roofing',
    suburb: 'Newtown',
    state: 'NSW',
    description: 'Roof leak above bedroom, tiles possibly cracked',
    urgency: 'Urgent',
    customer_name: 'Lisa Chen',
    customer_phone: '0445 678 901',
    customer_email: 'lisa.chen@yahoo.com',
    full_address: '23 King St, Newtown NSW 2042',
    job_notes: 'Terrace house, 2 storey. Leak appears when raining.',
    price_cents: 3000,
    is_sold: false,
  },
  {
    category: 'Electrical',
    suburb: 'Marrickville',
    state: 'NSW',
    description: 'Switchboard upgrade from fuses to circuit breakers',
    urgency: 'Standard',
    customer_name: 'David Park',
    customer_phone: '0456 789 012',
    customer_email: 'dpark@hotmail.com',
    full_address: '55 Illawarra Rd, Marrickville NSW 2204',
    job_notes: 'Old switchboard with ceramic fuses. Needs safety switch too.',
    price_cents: 3000,
    is_sold: false,
  },
  {
    category: 'Plumbing',
    suburb: 'Cronulla',
    state: 'NSW',
    description: 'Blocked drain in backyard, water pooling',
    urgency: 'Urgent',
    customer_name: 'Rachel Brown',
    customer_phone: '0467 890 123',
    customer_email: 'rachel.b@gmail.com',
    full_address: '12 Elouera Rd, Cronulla NSW 2230',
    job_notes: 'Stormwater drain appears blocked. Garden flooding.',
    price_cents: 3000,
    is_sold: false,
  },
  {
    category: 'Building',
    suburb: 'Balmain',
    state: 'NSW',
    description: 'Deck repair - several rotten boards need replacing',
    urgency: 'Flexible',
    customer_name: 'Mark Thompson',
    customer_phone: '0478 901 234',
    customer_email: 'mthompson@icloud.com',
    full_address: '7 Darling St, Balmain NSW 2041',
    job_notes: 'Hardwood deck, approx 20sqm. 5-6 boards rotten.',
    price_cents: 3000,
    is_sold: false,
  },
];

// Clear existing demo data
await supabase
  .from('tradielock_purchases')
  .delete()
  .neq('id', '00000000-0000-0000-0000-000000000000');

await supabase
  .from('tradielock_leads')
  .delete()
  .neq('id', '00000000-0000-0000-0000-000000000000');

// Insert new leads
const { data: leads, error: insertError } = await supabase
  .from('tradielock_leads')
  .insert(demoLeads)
  .select();

if (insertError) {
  console.error('Error seeding leads:', insertError.message);
  process.exit(1);
}

console.log(`\nSeeded ${leads.length} leads:`);
leads.forEach(l => {
  const status = l.is_sold ? 'SOLD' : 'AVAILABLE';
  console.log(`  [${status}] ${l.category} - ${l.suburb}, ${l.state}: ${l.description}`);
});

// Create purchase records for sold leads assigned to our tradie
const soldToTradie = leads.filter(l => l.is_sold && l.sold_to_tradie_id === tradieId);
if (soldToTradie.length) {
  const purchases = soldToTradie.map(l => ({
    tradie_id: tradieId,
    lead_id: l.id,
    amount_cents: l.price_cents,
    status: 'completed',
    purchased_at: l.sold_at,
  }));

  const { error: purchaseError } = await supabase
    .from('tradielock_purchases')
    .insert(purchases);

  if (purchaseError) {
    console.error('Error creating purchases:', purchaseError.message);
  } else {
    console.log(`\nCreated ${purchases.length} purchase record(s) for demo tradie.`);
  }
}

console.log('\nDone! Demo tradie PIN: 1234');
