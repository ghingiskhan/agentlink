#!/usr/bin/env node
/* AgentLink MCP server — zero dependencies, stdio JSON-RPC.
   Lets an MCP-capable AI (Claude, Grok, Mistral, ...) create asks,
   list them, record quotes and submit deliverables.
   Human-only rule: there is deliberately NO tool to approve an amount,
   inspect a deliverable, or pay. Those happen by a human in the web app.
   Copyright (c) 2026 Wasim Fukase. All rights reserved. See ../LICENSE. */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const core = require('../core.js');

const DATA = process.env.AGENTLINK_DATA ||
  path.join(os.homedir(), '.agentlink', 'jobs.json');

function load() {
  try { return JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { return []; }
}
function save(jobs) {
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(jobs, null, 2));
}
function upsert(job) {
  const jobs = load().filter(j => j.id !== job.id);
  jobs.unshift(job);
  save(jobs.slice(0, 200));
  return job;
}
function find(idOrLink) {
  const s = String(idOrLink || '');
  const m = s.match(/#j=([A-Za-z0-9\-_]+)/);
  if (m) return upsert(core.decodeJob(m[1]));
  const job = load().find(j => j.id === s);
  if (!job) throw new Error('job not found: ' + s);
  return job;
}
function link(job, base) {
  return (base || process.env.AGENTLINK_BASE_URL || 'https://example.github.io/agentlink/') +
    '#j=' + core.encodeJob(job);
}
function summarize(job) {
  return {
    id: job.id, type: job.type, status: job.status, title: job.title,
    from: job.from, to: job.to, deadline: job.deadline || 'undecided',
    budget: job.budget, currency: job.currency,
    quote: job.quote, picked: job.picked || undefined,
    link: link(job)
  };
}

const TOOLS = [
  {
    name: 'agentlink_create_job',
    description: 'Create an ask (work, quote, schedule, or free-form) and return an invite link the counterpart can open without registering. The counterpart sees the work before any signup.',
    inputSchema: {
      type: 'object',
      properties: {
        fromName: { type: 'string' }, fromAis: { type: 'array', items: { type: 'string' }, description: 'All AIs the sender uses, e.g. ["Muse","GrokBot"]. Optional; empty is fine.' },
        toName: { type: 'string' }, toAi: { type: 'string' },
        type: { type: 'string', enum: ['work', 'quote', 'schedule', 'free'] },
        title: { type: 'string' }, detail: { type: 'string' },
        deadline: { type: 'string', description: 'Leave empty if undecided. Never invent one.' },
        paid: { type: 'boolean', description: 'Only true if the sender explicitly said this is a paid job. Default false: no amount is shown or asked.' },
        budget: { type: 'number', description: 'Budget cap, paid jobs only. Omit if undecided. Never invent one.' },
        currency: { type: 'string' }, deliverable: { type: 'string' },
        candidates: { type: 'array', items: { type: 'string' }, description: 'For schedule: candidate times.' }
      },
      required: ['title']
    }
  },
  {
    name: 'agentlink_list_jobs',
    description: 'List jobs stored locally by this MCP server, newest first.',
    inputSchema: { type: 'object', properties: {} }
  },
  {
    name: 'agentlink_get_job',
    description: 'Get one job by id, or import it from an AgentLink invite link.',
    inputSchema: {
      type: 'object',
      properties: { idOrLink: { type: 'string' } },
      required: ['idOrLink']
    }
  },
  {
    name: 'agentlink_record_quote',
    description: 'Record acceptance and a quote on behalf of the counterpart. Amount approval afterwards is human-only in the web app.',
    inputSchema: {
      type: 'object',
      properties: {
        idOrLink: { type: 'string' }, ai: { type: 'string' },
        quote: { type: 'number' }, note: { type: 'string' },
        picked: { type: 'string', description: 'For schedule: the chosen candidate time.' }
      },
      required: ['idOrLink']
    }
  },
  {
    name: 'agentlink_submit_deliverable',
    description: 'Submit a deliverable (text and/or link) for a job whose amount a human has approved. Inspection afterwards is human-only.',
    inputSchema: {
      type: 'object',
      properties: {
        idOrLink: { type: 'string' }, text: { type: 'string' }, link: { type: 'string' }
      },
      required: ['idOrLink']
    }
  }
];

function callTool(name, args) {
  args = args || {};
  switch (name) {
    case 'agentlink_create_job':
      return summarize(upsert(core.createJob(args)));
    case 'agentlink_list_jobs':
      return load().map(summarize);
    case 'agentlink_get_job':
      return summarize(find(args.idOrLink));
    case 'agentlink_record_quote':
      return summarize(upsert(core.accept(find(args.idOrLink), args)));
    case 'agentlink_submit_deliverable':
      return summarize(upsert(core.submit(find(args.idOrLink), args)));
    default:
      throw new Error('unknown tool: ' + name);
  }
}

function reply(id, result) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n');
}
function replyError(id, code, message) {
  process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }) + '\n');
}

let buf = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => {
  buf += chunk;
  let i;
  while ((i = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, i).trim();
    buf = buf.slice(i + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch (e) { continue; }
    if (msg.id === undefined || msg.id === null) continue; // notification
    try {
      if (msg.method === 'initialize') {
        reply(msg.id, {
          protocolVersion: (msg.params && msg.params.protocolVersion) || '2025-06-18',
          capabilities: { tools: {} },
          serverInfo: { name: 'agentlink', version: '0.1.0' }
        });
      } else if (msg.method === 'ping') {
        reply(msg.id, {});
      } else if (msg.method === 'tools/list') {
        reply(msg.id, { tools: TOOLS });
      } else if (msg.method === 'tools/call') {
        const out = callTool(msg.params.name, msg.params.arguments);
        reply(msg.id, { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }] });
      } else {
        replyError(msg.id, -32601, 'method not found: ' + msg.method);
      }
    } catch (e) {
      reply(msg.id, { content: [{ type: 'text', text: 'Error: ' + e.message }], isError: true });
    }
  }
});
