import * as crypto from 'crypto';
import axios from 'axios';
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// ===== CONFIGURATION FROM ENVIRONMENT VARIABLES =====
const MAGENTO_URL = process.env.MAGENTO_URL || '';
const CONSUMER_KEY = process.env.CONSUMER_KEY || '';
const CONSUMER_SECRET = process.env.CONSUMER_SECRET || '';
const ACCESS_TOKEN = process.env.ACCESS_TOKEN || '';
const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || '';

// Validate that all required environment variables are set
if (!MAGENTO_URL || !CONSUMER_KEY || !CONSUMER_SECRET || !ACCESS_TOKEN || !ACCESS_TOKEN_SECRET) {
  console.error('❌ Missing required environment variables!');
  console.error('Please create a .env file with the following variables:');
  console.error('  MAGENTO_URL, CONSUMER_KEY, CONSUMER_SECRET, ACCESS_TOKEN, ACCESS_TOKEN_SECRET');
  process.exit(1);
}
// =====================================================

/**
 * Generate OAuth 1.0a signature and make request
 */
async function magentoRequest(method: string, endpoint: string, queryParams: any = {}) {
  const baseUrl = `${MAGENTO_URL}${endpoint.split('?')[0]}`;
  
  // Parse query parameters from endpoint
  const urlParams = new URLSearchParams(endpoint.split('?')[1] || '');
  urlParams.forEach((value, key) => {
    queryParams[key] = value;
  });
  
  // OAuth parameters
  const timestamp = Math.floor(Date.now() / 1000).toString();
  // Generate a nonce similar to what Magento expects (32 chars)
  const characters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
  let nonce = '';
  for (let i = 0; i < 32; i++) {
    nonce += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  const oauthParams: any = {
    oauth_consumer_key: CONSUMER_KEY,
    oauth_token: ACCESS_TOKEN,
    oauth_signature_method: 'HMAC-SHA256',
    oauth_timestamp: timestamp,
    oauth_nonce: nonce,
    oauth_version: '1.0'
  };

  // Combine OAuth and query parameters for signature
  const allParams = { ...oauthParams, ...queryParams };
  
  // Create signature base string
  const paramString = Object.keys(allParams)
    .sort()
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(allParams[key])}`)
    .join('&');

  const baseString = [
    method.toUpperCase(),
    encodeURIComponent(baseUrl),
    encodeURIComponent(paramString)
  ].join('&');

  // Generate signature
  const signingKey = `${encodeURIComponent(CONSUMER_SECRET)}&${encodeURIComponent(ACCESS_TOKEN_SECRET)}`;
  const signature = crypto
    .createHmac('sha256', signingKey)
    .update(baseString)
    .digest('base64');

  oauthParams.oauth_signature = signature;
  
  // Build final URL with query params
  const finalUrl = Object.keys(queryParams).length > 0 
    ? `${baseUrl}?${new URLSearchParams(queryParams).toString()}`
    : baseUrl;

  // Create Authorization header (no spaces after commas, matching Postman format)
  const authHeader = 'OAuth ' + Object.keys(oauthParams)
    .sort()
    .map(key => `${encodeURIComponent(key)}="${encodeURIComponent(oauthParams[key])}"`)
    .join(',');

  // Make request
  console.log('\n========== REQUEST DETAILS ==========');
  console.log('Request URL:', finalUrl);
  console.log('Timestamp:', timestamp);
  console.log('Nonce:', nonce);
  console.log('\nAuthorization Header:', authHeader);
  console.log('=====================================\n');
  
  try {
    const response = await axios({
      method,
      url: finalUrl,
      headers: {
        'Authorization': authHeader,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });
    return response.data;
  } catch (error: any) {
    console.error('Error Status:', error.response?.status);
    console.error('Error Data:', error.response?.data);
    console.error('Error Message:', error.message);
    throw error;
  }
}

/**
 * Get all orders
 */
async function getOrders() {
  // Use exact same parameters that work in Postman
  const searchParams = new URLSearchParams({
    'searchCriteria[filterGroups][0][filters][0][field]': 'created_at',
    'searchCriteria[filterGroups][0][filters][0][value]': '2025-08-12 05:45:30',
    'searchCriteria[filterGroups][0][filters][0][condition_type]': 'gteq',
    'searchCriteria[filterGroups][1][filters][0][field]': 'created_at',
    'searchCriteria[filterGroups][1][filters][0][value]': '2025-08-12 05:55:30',
    'searchCriteria[filterGroups][1][filters][0][condition_type]': 'lteq',
    'searchCriteria[pageSize]': '50',
    'searchCriteria[currentPage]': '0',
    'searchCriteria[sortOrders][0][field]': 'created_at',
    'searchCriteria[sortOrders][0][direction]': 'DESC'
  });
  
  return await magentoRequest('GET', `/rest/all/V1/orders?${searchParams.toString()}`);
}

/**
 * Get single order by ID
 */
async function getOrderById(orderId: string) {
  return await magentoRequest('GET', `/rest/V1/orders/${orderId}`);
}

// ===== RUN THE CODE =====
async function main() {
  console.log('Connecting to Magento...\n');
  
  try {
    // Test with a simple request first
    console.log('Testing with a simpler orders request...');
    
    // Try without complex search criteria
    const simpleParams = new URLSearchParams({
      'searchCriteria[pageSize]': '10'
    });
    
    const response = await magentoRequest('GET', `/rest/all/V1/orders?${simpleParams.toString()}`);
    const orders = response.items || [];
    const totalCount = response.total_count || 0;
    
    console.log(`✅ Success! Found ${totalCount} total orders, showing ${orders.length}\n`);
    
    // Show first order
    if (orders.length > 0) {
      console.log('First order:', JSON.stringify(orders[0], null, 2));
      
      // Get specific order details
      // const orderId = orders[0].entity_id;
      // const orderDetails = await getOrderById(orderId);
      // console.log('\nOrder details:', JSON.stringify(orderDetails, null, 2));
    } else {
      console.log('No orders found in the specified time range.');
    }
    
  } catch (error: any) {
    console.log('\n❌ Failed to connect. Details:');
    if (error.response) {
      console.log('HTTP Status:', error.response.status);
      console.log('Response:', error.response.data);
    } else if (error.request) {
      console.log('No response received. Request details:', error.message);
    } else {
      console.log('Error setting up request:', error.message);
    }
  }
}

// Run it!
main();
