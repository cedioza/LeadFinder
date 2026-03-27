import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Error: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in your .env file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function register(email, password) {
  console.log(`Creating user: ${email}...`);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error(`Error creating ${email}:`, error.message);
  } else {
    console.log(`User ${email} created successfully!`);
  }
}

async function run() {
    await register('demo_v3_iagentrix@gmail.com', 'DemoUser2026!');
    await register('cristiandiozastaion_v2@gmail.com', 'DemoUser2026!');
}

run();
