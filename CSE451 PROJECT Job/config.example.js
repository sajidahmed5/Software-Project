// Copy this file to config.js and add your actual credentials
const CONFIG = {
  supabase: {
    url: 'YOUR_SUPABASE_URL',
    anonKey: 'YOUR_SUPABASE_ANON_KEY'
  },
  groq: {
    apiKey: 'YOUR_GROQ_API_KEY',
    model: 'llama-3.1-70b-versatile', // or mixtral-8x7b-32768, gemma2-9b-it
    baseUrl: 'https://api.groq.com/openai/v1'
  }
};
