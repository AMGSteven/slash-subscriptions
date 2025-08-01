// Debug script to check Plaid configuration
console.log('=== Plaid Configuration Debug ===');
console.log('VITE_PLAID_CLIENT_ID:', import.meta.env.VITE_PLAID_CLIENT_ID ? 'Present' : 'Missing');
console.log('VITE_PLAID_SECRET:', import.meta.env.VITE_PLAID_SECRET ? 'Present' : 'Missing');
console.log('VITE_PLAID_ENV:', import.meta.env.VITE_PLAID_ENV);

// Check if environment is valid
const validEnvironments = ['sandbox', 'development', 'production'];
const currentEnv = import.meta.env.VITE_PLAID_ENV;
console.log('Environment valid:', validEnvironments.includes(currentEnv));

// Check PlaidEnvironments import
import { PlaidEnvironments } from 'plaid';
console.log('Available Plaid environments:', Object.keys(PlaidEnvironments));
console.log('Selected environment URL:', PlaidEnvironments[currentEnv]);

export const debugPlaidConfig = () => {
  return {
    clientId: import.meta.env.VITE_PLAID_CLIENT_ID,
    secret: import.meta.env.VITE_PLAID_SECRET,
    environment: import.meta.env.VITE_PLAID_ENV,
    isConfigured: !!(import.meta.env.VITE_PLAID_CLIENT_ID && import.meta.env.VITE_PLAID_SECRET && import.meta.env.VITE_PLAID_ENV)
  };
};
