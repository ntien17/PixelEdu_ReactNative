require('dotenv').config();

const {
  createClient,
} = require('@supabase/supabase-js');

const supabaseUrl =
  process.env.SUPABASE_URL;

const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY;

// ======================================================
// DEBUG SUPABASE CONFIG
// ======================================================

console.log(
  '========== SUPABASE CONFIG =========='
);

console.log(
  'SUPABASE_URL:',
  supabaseUrl
);

console.log(
  'SERVICE_ROLE_KEY_EXISTS:',
  !!supabaseKey
);

console.log(
  'SERVICE_ROLE_KEY_LENGTH:',
  supabaseKey?.length
);

console.log(
  'SERVICE_ROLE_KEY_START:',
  supabaseKey?.substring(0, 10)
);

console.log(
  '====================================='
);

// ======================================================
// VALIDATE ENV
// ======================================================

if (!supabaseUrl) {
  throw new Error(
    'Thiếu SUPABASE_URL trong file .env'
  );
}

if (!supabaseKey) {
  throw new Error(
    'Thiếu SUPABASE_SERVICE_ROLE_KEY trong file .env'
  );
}

// ======================================================
// CREATE SUPABASE CLIENT
// ======================================================

const supabase = createClient(
  supabaseUrl,
  supabaseKey
);

// ======================================================
// EXPORT
// ======================================================

module.exports = supabase;