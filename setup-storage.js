import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ckfknlxkbetfkkdlxljz.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNrZmtubHhrYmV0ZmtrZGx4bGp6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg3NTA1NDksImV4cCI6MjA3NDMyNjU0OX0.V6KWrj4U-93suuCU2t4fs8oubV-HM_Gkr-hqcjsYIq4';

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupStorage() {
  console.log('Setting up Supabase Storage...');

  try {
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      console.error('Error listing buckets:', listError);
      return;
    }

    console.log('Existing buckets:', buckets?.map(b => b.name));

    const bucketExists = buckets?.some(b => b.name === 'profile-photos');

    if (!bucketExists) {
      console.log('Creating profile-photos bucket...');

      const { data, error } = await supabase.storage.createBucket('profile-photos', {
        public: true,
        fileSizeLimit: 5242880,
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
      });

      if (error) {
        console.error('Error creating bucket:', error);
        return;
      }

      console.log('Bucket created successfully:', data);
    } else {
      console.log('Bucket already exists!');
    }

    console.log('\nStorage setup complete!');
    console.log('You can now upload profile photos.');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

setupStorage();
