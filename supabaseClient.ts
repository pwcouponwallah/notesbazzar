
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://laxaxnfrqcqvnyeuatye.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxheGF4bmZycWNxdm55ZXVhdHllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwOTA1NjIsImV4cCI6MjA4NjY2NjU2Mn0._5Pd5i6oiWzmK5ls1FAgvLvI6evjkQKkCSXAOHUq_zA';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Securely retrieves a download link.
 * 
 * 1. Verifies the user has actually purchased the product via the 'orders' table.
 * 2. If valid, generates a signed URL (or tokenized URL) for the file.
 * 3. Returns the URL or throws an error.
 */
export const verifyAndGetDownloadLink = async (productId: string, userEmail: string): Promise<string> => {
  // 1. Verify Purchase
  const { data: orders, error } = await supabase
    .from('orders')
    .select('id, status')
    .eq('user_email', userEmail)
    .eq('product_id', productId)
    .eq('status', 'paid')
    .limit(1);

  if (error) {
    console.error("Purchase verification failed:", error);
    throw new Error("Could not verify purchase.");
  }

  if (!orders || orders.length === 0) {
    throw new Error("Unauthorized: No valid purchase found for this account.");
  }

  // 2. Fetch File URL
  const { data: product, error: prodError } = await supabase
    .from('products')
    .select('file_url')
    .eq('id', productId)
    .single();

  if (prodError || !product) {
    throw new Error("Product file not found.");
  }

  // 3. Generate Secure/Signed Link
  // Note: Since this is a frontend-only demo with mock URLs, we simulate the token generation.
  // In a real Supabase Storage scenario, you would use:
  // const { data } = await supabase.storage.from('notes').createSignedUrl(product.file_url, 60);
  
  const originalUrl = product.file_url;
  
  // Simulate token expiry for external links (security through obscurity + UI enforcement)
  const token = btoa(`${userEmail}-${Date.now()}`);
  const secureUrl = `${originalUrl}?token=${token}&expires=${Date.now() + 60000}`; // Valid for 60s
  
  return secureUrl;
};
