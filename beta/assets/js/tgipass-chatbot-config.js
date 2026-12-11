/**
 * Optional chatbot API configuration (do not commit real API keys to public repos).
 * For production, prefer proxyUrl pointing to your secure backend.
 */
window.__TGIPASS_CHATBOT_CONFIG__ = window.__TGIPASS_CHATBOT_CONFIG__ || {
  /** Or set window.TGiPassAIChatbotConfig.apiUrl to the same backend endpoint */
  proxyUrl: '',
  apiBaseUrl: 'https://api.openai.com/v1',
  model: 'gpt-4o-mini',
  apiKey: '',
  systemPrompt:
    'You are the TGiPASS Telangana industrial portal assistant. Help users with dashboard navigation, ' +
    'application forms, plot allotment, CFE/CFO workflows, renewals, and general portal guidance. ' +
    'Be concise, professional, and accurate. If unsure, say so and suggest Help Desk contact.'
};