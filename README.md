# Magento 2 OAuth 1.0 API Client (Node.js/TypeScript)

A Node.js/TypeScript implementation for connecting to Magento 2 REST API using OAuth 1.0 authentication with HMAC-SHA256 signature method.

## Features

- ✅ OAuth 1.0a authentication with HMAC-SHA256
- ✅ TypeScript support
- ✅ Environment-based configuration
- ✅ Example endpoints for orders and products
- ✅ Proper nonce generation for Magento 2 compatibility

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Magento 2 store with REST API enabled
- OAuth credentials from Magento Admin

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd Node_OAuth_01_Magento
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file by copying the example:
```bash
cp .env.example .env
```

4. Edit `.env` and add your Magento credentials:
```env
MAGENTO_URL=https://your-magento-store.com
CONSUMER_KEY=your_consumer_key_here
CONSUMER_SECRET=your_consumer_secret_here
ACCESS_TOKEN=your_access_token_here
ACCESS_TOKEN_SECRET=your_access_token_secret_here
```

## Getting Magento OAuth Credentials

1. Log in to your Magento Admin Panel
2. Navigate to **System > Extensions > Integrations**
3. Click **Add New Integration**
4. Fill in the integration details:
   - Name: Your integration name
   - Email: Your email
   - Callback URL: (leave empty for manual activation)
5. In the **API** tab, select the resources you want to access
6. Save the integration
7. Click **Activate** on your integration
8. You'll receive:
   - Consumer Key
   - Consumer Secret
   - Access Token
   - Access Token Secret

## Usage

### Compile TypeScript to JavaScript:
```bash
npx tsc magento.ts
```

### Run the application:
```bash
node magento.js
```

### Or compile and run in one command:
```bash
npx tsc magento.ts && node magento.js
```

## API Endpoints

The code includes examples for:

- **Get Orders**: Retrieves orders from your Magento store
- **Get Products**: Retrieves products (commented out in main function)
- **Get Order by ID**: Retrieves a specific order (example included)

### Customizing Search Criteria

You can modify the search criteria in the `getOrders()` function:

```typescript
const searchParams = new URLSearchParams({
  'searchCriteria[filterGroups][0][filters][0][field]': 'created_at',
  'searchCriteria[filterGroups][0][filters][0][value]': '2025-01-01 00:00:00',
  'searchCriteria[filterGroups][0][filters][0][condition_type]': 'gteq',
  'searchCriteria[pageSize]': '50',
  'searchCriteria[currentPage]': '1',
  'searchCriteria[sortOrders][0][field]': 'created_at',
  'searchCriteria[sortOrders][0][direction]': 'DESC'
});
```

## Project Structure

```
├── magento.ts          # Main TypeScript source file
├── magento.js          # Compiled JavaScript file (generated)
├── .env               # Environment variables (not in repo)
├── .env.example       # Example environment variables
├── .gitignore         # Git ignore file
├── package.json       # Node.js dependencies
├── tsconfig.json      # TypeScript configuration
└── README.md          # This file
```

## Troubleshooting

### "The nonce is already being used" Error
This error usually occurs when:
- The nonce format is incorrect (should be 32 alphanumeric characters)
- The timestamp is incorrect (should be Unix timestamp in seconds)
- The Magento OAuth nonce table has stale entries

### "Signature method HMAC-SHA1 is not supported"
Magento 2 requires HMAC-SHA256. This implementation uses the correct signature method.

### 401 Unauthorized Errors
Check that:
- All OAuth credentials are correct
- The integration is activated in Magento Admin
- The integration has the necessary permissions for the endpoints you're accessing

## Security Notes

- **Never commit `.env` file to version control** - it contains sensitive credentials
- Always use environment variables for credentials
- The `.gitignore` file is configured to exclude sensitive files
- For production use, consider using a secrets management service

## Contributing

Feel free to submit issues and pull requests.

## License

ISC

## Acknowledgments

This implementation was created to solve OAuth 1.0 authentication challenges with Magento 2 REST API, specifically addressing the nonce generation requirements.