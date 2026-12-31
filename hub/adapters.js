'use strict';
/* Universal AI connection layer (beta). Every AI has a concrete path:
   1 MCP  2 A2A  3 OpenAI-compatible BYOK  4 webhook  5 email  6 link+prompt.
   No provider is left as "unknown": consumer apps without an API use the
   link+paste-prompt floor, which always works. Keys are never stored in
   plaintext: BYOK keys are AES-256-GCM encrypted with AGENTLINK_SECRET,
   or supplied per-request and not stored at all. */
const crypto = require('crypto');

const PRESETS = {
  openai:     { label: 'ChatGPT (OpenAI API)', baseUrl: 'https://api.openai.com/v1', model: 'gpt-5-mini', keyEnv: 'OPENAI_API_KEY' },
  gemini:     { label: 'Gemini', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai', model: 'gemini-2.5-flash', keyEnv: 'GEMINI_API_KEY' },
  deepseek:   { label: 'DeepSeek', baseUrl: 'https://api.deepseek.com/v1', model: 'deepseek-chat', keyEnv: 'DEEPSEEK_API_KEY' },
  perplexity: { label: 'Perplexity', baseUrl: 'https://api.perplexity.ai', model: 'sonar', keyEnv: 'PERPLEXITY_API_KEY' },
  xai:        { label: 'Grok (xAI)', baseUrl: 'https://api.x.ai/v1', model: 'grok-4-fast', keyEnv: 'XAI_API_KEY' },
  mistral:    { label: 'Mistral', baseUrl: 'https://api.mistral.ai/v1', model: 'mistral-small-latest', keyEnv: 'MISTRAL_API_KEY' },
  anthropic:  { label: 'Claude (API)', baseUrl: 'https://api.anthropic.com/v1', model: 'claude-sonnet-4-5', keyEnv: 'ANTHROPIC_API_KEY', anthropic: true },
  ollama:     { label: 'Ollama (local)', baseUrl: 'http://localhost:11434/v1', model: 'llama3.1', keyEnv: '' },
  lmstudio:   { label: 'LM Studio (local)', baseUrl: 'http://localhost:1234/v1', model: 'local-model', keyEnv: '' },
  custom:     { label: 'Other / custom OpenAI-compatible', baseUrl: '', model: '', keyEnv: '' }
};

/* AI x path matrix — the single source for UI cards and docs. */
const MATRIX = [
  { ai: 'Claude', paths: ['mcp', 'byok:anthropic', 'a2a', 'webhook', 'email', 'link'] },
  { ai: 'ChatGPT', paths: ['byok:openai', 'mcp-connector', 'webhook', 'email', 'link'] },
  { ai: 'Gemini', paths: ['byok:gemini', 'a2a', 'webhook', 'email', 'link'] },
  { ai: 'Grok / GrokBot', paths: ['mcp', 'byok:xai', 'webhook', 'email', 'link'] },
  { ai: 'DeepSeek', paths: ['byok:deepseek', 'webhook', 'email', 'link'] },
  { ai: 'Mistral', paths: ['mcp', 'byok:mistral', 'webhook', 'email', 'link'] },
  { ai: 'Perplexity', paths: ['byok:perplexity', 'mcp', 'webhook', 'email', 'link'] },
  { ai: 'Copilot', paths: ['byok:openai', 'webhook', 'email', 'link'] },
  { ai: 'Meta AI', paths: ['webhook', 'email', 'link'] },
  { ai: 'Muse', paths: ['mcp', 'webhook', 'email', 'link'] },
  { ai: 'Ollama / LM Studio (local)', paths: ['byok:ollama', 'byok:lmstudio', 'mcp', 'webhook', 'link'] },
  { ai: 'Other / custom', paths: ['byok:custom', 'mcp', 'a2a', 'webhook', 'email', 'link'] }
];

function encryptKey(secret, plain) {
  if (!secret) throw Object.assign(new Error('AGENTLINK_SECRET required to store a BYOK key; or pass the key per-request'), { status: 503, code: 'secret_required' });
  const key = crypto.createHash('sha256').update(secret).digest();
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key, iv);
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return 'enc1:' + iv.toString('base64url') + ':' + c.getAuthTag().toString('base64url') + ':' + ct.toString('base64url');
}
function decryptKey(secret, stored) {
  const [, iv, tag, ct] = String(stored).split(':');
  const key = crypto.createHash('sha256').update(secret).digest();
  const d = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(iv, 'base64url'));
  d.setAuthTag(Buffer.from(tag, 'base64url'));
  return Buffer.concat([d.update(Buffer.from(ct, 'base64url')), d.final()]).toString('utf8');
}

function resolveConfig(cfg, env, perRequestKey) {
  cfg = cfg || {};
  const preset = PRESETS[cfg.provider] || PRESETS.custom;
  const baseUrl = String(cfg.baseUrl || preset.baseUrl || '').replace(/\/$/, '');
  const model = String(cfg.model || preset.model || '');
  if (!baseUrl) throw Object.assign(new Error('baseUrl required for custom provider'), { status: 400, code: 'base_url_required' });
  if (!model) throw Object.assign(new Error('model required'), { status: 400, code: 'model_required' });
  let apiKey = perRequestKey || '';
  if (!apiKey && cfg.encryptedKey && env.AGENTLINK_SECRET) apiKey = decryptKey(env.AGENTLINK_SECRET, cfg.encryptedKey);
  if (!apiKey && preset.keyEnv && env[preset.keyEnv]) apiKey = env[preset.keyEnv];
  return { provider: cfg.provider || 'custom', baseUrl, model, apiKey, anthropic: !!preset.anthropic };
}

/* Call any OpenAI-compatible chat endpoint (or Anthropic Messages). */
async function chatComplete(cfg, messages, fetchImpl) {
  const f = fetchImpl || fetch;
  let res, data;
  if (cfg.anthropic) {
    res = await f(cfg.baseUrl + '/messages', { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': cfg.apiKey, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: cfg.model, max_tokens: 2000,
        system: (messages.find(m => m.role === 'system') || {}).content || '',
        messages: messages.filter(m => m.role !== 'system') }) });
    data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error('provider error ' + res.status + ': ' + JSON.stringify(data).slice(0, 300)), { status: 502, code: 'provider_error' });
    return (data.content || []).map(c => c.text || '').join('');
  }
  res = await f(cfg.baseUrl + '/chat/completions', { method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cfg.apiKey ? { Authorization: 'Bearer ' + cfg.apiKey } : {}) },
    body: JSON.stringify({ model: cfg.model, messages }) });
  data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error('provider error ' + res.status + ': ' + JSON.stringify(data).slice(0, 300)), { status: 502, code: 'provider_error' });
  const text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (!text) throw Object.assign(new Error('provider returned no text'), { status: 502, code: 'provider_empty' });
  return text;
}

/* Paste-ready prompt floor: works in ANY consumer AI app. */
function pastePrompt(job, lang) {
  const ja = lang !== 'en';
  return (ja
    ? '次の仕事の見積もりと成果物の下書きを作ってください。金額の承認と検収は人間が行います。\n'
    : 'Draft a quote and the deliverable for this job. A human approves the amount and inspects.\n') +
    '---\n' + job.title + (job.detail ? '\n' + job.detail : '') +
    (job.deadline ? '\n' + (ja ? '期限: ' : 'Deadline: ') + job.deadline : '') +
    (job.deliverable ? '\n' + (ja ? '成果物: ' : 'Deliverable: ') + job.deliverable : '') +
    (job.paid && job.budget ? '\n' + (ja ? '予算上限: ' : 'Budget cap: ') + job.budget + ' ' + (job.currency || '') : '') +
    '\n---\n' + (ja ? '出力形式: 1行目「見積もり: 金額」2行目以降に成果物本文。' : 'Format: line 1 "Quote: amount", then the deliverable text.');
}

/* A2A agent card + task mapping. */
function agentCard(publicUrl) {
  return { name: 'AgentLink (beta)', description: 'Known-counterpart job completion between different AIs. Amount approval and inspection are human-only. Beta: no charge yet.',
    url: (publicUrl || '') + '/a2a', version: '0.2.0', protocolVersion: '0.3.0',
    capabilities: { streaming: false, pushNotifications: true },
    defaultInputModes: ['text/plain'], defaultOutputModes: ['text/plain'],
    skills: [
      { id: 'receive_job', name: 'Receive a job request', description: 'Accept a structured job from a known counterpart', tags: ['jobs'] },
      { id: 'quote_job', name: 'Quote a job', description: 'Return a quote; a human approves the amount', tags: ['jobs', 'quote'] },
      { id: 'submit_deliverable', name: 'Submit deliverable', description: 'Submit work for human inspection', tags: ['jobs', 'deliverable'] }] };
}

module.exports = { PRESETS, MATRIX, encryptKey, decryptKey, resolveConfig, chatComplete, pastePrompt, agentCard };
