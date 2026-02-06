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

const args = process.argv.slice(2);

function getArg(name) {
  const idx = args.indexOf(`--${name}`);
  return idx !== -1 ? args[idx + 1] : null;
}

async function listTradies() {
  const { data, error } = await supabase
    .from('tradielock_tradies')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error:', error.message);
    return;
  }

  if (!data.length) {
    console.log('No tradies found.');
    return;
  }

  console.log(`\n${data.length} tradie(s):\n`);
  data.forEach(t => {
    console.log(`  ${t.name} (${t.business_name}) - PIN: ${t.pin} - ${t.trade} - ${t.location || 'No location'}`);
  });
  console.log('');
}

async function addTradie() {
  const name = getArg('name');
  const pin = getArg('pin');
  const business = getArg('business');
  const trade = getArg('trade');
  const email = getArg('email');
  const phone = getArg('phone');
  const location = getArg('location');

  if (!name || !pin || !business || !trade) {
    console.error('Usage: node add-tradie.mjs --name "Name" --pin "1234" --business "Business Name" --trade "Plumber" [--email "email"] [--phone "phone"] [--location "Sydney, NSW"]');
    process.exit(1);
  }

  // Check for existing PIN
  const { data: existing } = await supabase
    .from('tradielock_tradies')
    .select('id')
    .eq('pin', pin)
    .single();

  if (existing) {
    console.error(`Error: PIN "${pin}" is already in use.`);
    process.exit(1);
  }

  const { data, error } = await supabase
    .from('tradielock_tradies')
    .insert({
      name,
      pin,
      business_name: business,
      trade,
      email: email || null,
      phone: phone || null,
      location: location || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }

  console.log(`\nTradie added successfully!`);
  console.log(`  Name: ${data.name}`);
  console.log(`  Business: ${data.business_name}`);
  console.log(`  Trade: ${data.trade}`);
  console.log(`  PIN: ${data.pin}`);
  console.log(`  ID: ${data.id}\n`);
}

if (args.includes('--list')) {
  await listTradies();
} else {
  await addTradie();
}
