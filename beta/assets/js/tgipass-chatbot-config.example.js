/**
 * Copy to tgipass-chatbot-config.js and fill in your credentials.
 * Production: use proxyUrl (server-side) — never expose API keys in public builds.
 */
window.__TGIPASS_CHATBOT_CONFIG__ = {
  proxyUrl: 'https://your-api.example.com/tgipass/chat',
  apiBaseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  apiKey: 'sk-your-key-here',
  systemPrompt: 'You are the TGiPASS Telangana industrial portal assistant.'
};