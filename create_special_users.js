import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://tpfcnekcbreqrzacizkl.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRwZmNuZWtjYnJlcXJ6YWNpemtsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NzI3MjcsImV4cCI6MjA5MDA0ODcyN30.vHuI_hsplv_N9R4lPaKyHm78Qb6zVVCc3d3XyjiAchE'
);

async function createUsers() {
  const users = [
    { email: 'das@gmail.com', pass: 'das_access_2026' },
    { email: 'drask390@gmail.com', pass: 'das_access_2026' }
  ];

  for (const u of users) {
    console.log(`Creating user: ${u.email}...`);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: u.email,
        password: u.pass,
      });

      if (error) {
        console.error(`Error creating ${u.email}:`, error.message);
      } else {
        console.log(`Success! User ${u.email} created.`);
      }
    } catch (e) {
      console.error(`Exception creating ${u.email}:`, e.message);
    }
  }
}

createUsers();
