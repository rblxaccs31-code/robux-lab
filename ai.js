import { supabase } from './account-client.js';
const task = document.getElementById('task');
const effort = document.getElementById('effort');
const code = document.getElementById('code');
const send = document.getElementById('analyze');
const clearInput = document.getElementById('clear-input');
const newChat = document.getElementById('new-chat');
const chatLog = document.getElementById('chat-log');
const effortHint = document.getElementById('effort-hint');
const planStatus = document.getElementById('plan-status');
let currentPlan = 'free';
let busy = false;
const effortLabels = {low:'Quick responses',medium:'Balanced reasoning',high:'Deeper analysis'};

function applyPlan(plan, used, limit) {
  currentPlan = ['free','pro','ultra'].includes(plan) ? plan : 'free';
  const remaining = Number.isFinite(limit) ? Math.max(0, limit - (used || 0)) : null;
  if (planStatus) planStatus.textContent = currentPlan.toUpperCase() + ' PLAN · ' + (remaining === null ? ({free:'10',pro:'100',ultra:'500'}[currentPlan]) : remaining) + ' AI REQUESTS LEFT TODAY';
  for (const option of task.options) {
    const locked = currentPlan === 'free' ? !['review','debug','explain'].includes(option.value) : currentPlan === 'pro' && option.value === 'architect';
    option.disabled = locked;
    option.textContent = option.textContent.replace(/ \(Pro\)| \(Ultra\)/g, '') + (locked ? (option.value === 'architect' ? ' (Ultra)' : ' (Pro)') : '');
  }
  const high = [...effort.options].find(o => o.value === 'high');
  if (high) high.disabled = currentPlan === 'free';
  if (currentPlan === 'free' && effort.value === 'high') effort.value = 'medium';
  effortHint.textContent = currentPlan === 'free' ? 'Deep thinking requires Pro' : effortLabels[effort.value] || 'Balanced reasoning';
}

async function loadPlanStatus() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { applyPlan('free', 0, 10); if (planStatus) planStatus.textContent = 'SIGN IN REQUIRED · Sign in to use ROBUX AI'; return; }
  let plan = 'free', used = 0;
  const { data } = await supabase.from('user_subscriptions').select('plan,expires_at').eq('user_id', session.user.id).maybeSingle();
  if (data && (!data.expires_at || new Date(data.expires_at).getTime() > Date.now())) plan = data.plan;
  const today = new Date().toISOString().slice(0,10);
  const usage = await supabase.from('ai_usage_daily').select('request_count').eq('user_id', session.user.id).eq('usage_date', today).maybeSingle();
  used = usage.data?.request_count || 0;
  applyPlan(plan, used, {free:10,pro:100,ultra:500}[plan] || 10);
}
loadPlanStatus();
supabase.auth.onAuthStateChange(() => { loadPlanStatus(); });

effort.addEventListener('change', () => effortHint.textContent = currentPlan === 'free' && effort.value === 'high' ? 'Deep thinking requires Pro' : (effortLabels[effort.value] || 'Balanced reasoning'));

function nearChatBottom() {
  return chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 100;
}

function scrollChatToBottom(force = false) {
  if (!force && !nearChatBottom()) return;
  requestAnimationFrame(() => { chatLog.scrollTop = chatLog.scrollHeight; });
}

async function copyText(value, button) {
  const original = button.textContent;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
    } else {
      const field = document.createElement('textarea');
      field.value = value; field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.append(field); field.select();
      const copied = document.execCommand('copy'); field.remove();
      if (!copied) throw new Error('Copy unavailable');
    }
    button.textContent = 'Copied!';
  } catch {
    button.textContent = 'Select & copy';
  }
  setTimeout(() => { button.textContent = original; }, 1400);
}

function appendInlineMarkdown(parent, source) {
  const tokenPattern = /(\*\*[^*]+\*\*|(?<!\*)\*[^*\n]+\*(?!\*)|`[^`]+`)/g;
  let cursor = 0, match;
  while ((match = tokenPattern.exec(source))) {
    if (match.index > cursor) parent.append(document.createTextNode(source.slice(cursor, match.index)));
    const token = match[0];
    let node;
    if (token.startsWith('**')) { node = document.createElement('strong'); node.textContent = token.slice(2, -2); }
    else if (token.startsWith('`')) { node = document.createElement('code'); node.className = 'inline-code'; node.textContent = token.slice(1, -1); }
    else { node = document.createElement('em'); node.textContent = token.slice(1, -1); }
    parent.append(node); cursor = tokenPattern.lastIndex;
  }
  if (cursor < source.length) parent.append(document.createTextNode(source.slice(cursor)));
}

function renderMarkdown(target, source) {
  target.replaceChildren();
  const lines = source.replace(/\r/g, '').split('\n');
  let paragraph = [], list = null, listType = '';
  const flushParagraph = () => {
    if (!paragraph.length) return;
    const p = document.createElement('p'); p.className = 'markdown-paragraph';
    appendInlineMarkdown(p, paragraph.join(' ')); target.append(p); paragraph = [];
  };
  const flushList = () => { if (list) target.append(list); list = null; listType = ''; };
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) { flushParagraph(); flushList(); continue; }
    const heading = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (heading) {
      flushParagraph(); flushList();
      const h = document.createElement('h' + Math.min(heading[1].length + 1, 6));
      h.className = 'markdown-heading'; appendInlineMarkdown(h, heading[2]); target.append(h); continue;
    }
    const bullet = /^(?:[-*•])\s+(.+)$/.exec(trimmed);
    const numbered = /^\d+[.)]\s+(.+)$/.exec(trimmed);
    if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? 'ul' : 'ol';
      if (!list || listType !== type) { flushList(); list = document.createElement(type); list.className = 'markdown-list'; listType = type; }
      const li = document.createElement('li'); appendInlineMarkdown(li, (bullet || numbered)[1]); list.append(li); continue;
    }
    flushList(); paragraph.push(trimmed);
  }
  flushParagraph(); flushList();
}

function renderAssistantMessage(bubble, text) {
  bubble.replaceChildren();
  const pattern = /```([\w+#.-]*)\s*\n([\s\S]*?)```/g;
  let last = 0, match;
  while ((match = pattern.exec(text))) {
    if (match.index > last) {
      const prose = document.createElement('div');
      prose.className = 'answer-prose'; renderMarkdown(prose, text.slice(last, match.index).trim());
      if (prose.childNodes.length) bubble.append(prose);
    }
    const panel = document.createElement('section'); panel.className = 'code-panel';
    const bar = document.createElement('div'); bar.className = 'code-panel-bar';
    const language = document.createElement('span'); language.textContent = match[1] || 'Code';
    const copy = document.createElement('button'); copy.type = 'button'; copy.className = 'copy-code'; copy.textContent = 'Copy code';
    const codeBlock = document.createElement('pre'); const codeText = document.createElement('code');
    codeText.textContent = match[2].replace(/\n$/, ''); codeBlock.append(codeText);
    copy.addEventListener('click', () => copyText(codeText.textContent, copy));
    bar.append(language, copy); panel.append(bar, codeBlock); bubble.append(panel);
    last = pattern.lastIndex;
  }
  if (last < text.length) {
    const prose = document.createElement('div'); prose.className = 'answer-prose';
    renderMarkdown(prose, text.slice(last).trim()); if (prose.childNodes.length) bubble.append(prose);
  }
  if (!bubble.childNodes.length) bubble.textContent = text;
}

function addMessage(role, text='') {
  const welcome = chatLog.querySelector('.welcome-card');
  if (welcome) welcome.remove();
  const row = document.createElement('article'); row.className = `message ${role}`;
  const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = role === 'assistant' ? '✦' : 'You';
  const body = document.createElement('div'); body.className = 'message-body';
  const head = document.createElement('div'); head.className = 'message-head';
  const label = document.createElement('div'); label.className = 'message-label'; label.textContent = role === 'assistant' ? 'ROBUX AI' : 'YOU';
  head.append(label);
  const bubble = document.createElement('div'); bubble.className = 'bubble';
  if (role === 'assistant' && text) renderAssistantMessage(bubble, text); else bubble.textContent = text;
  if (role === 'assistant' && text) {
    const copyAll = document.createElement('button'); copyAll.type = 'button'; copyAll.className = 'copy-answer'; copyAll.textContent = 'Copy response';
    copyAll.addEventListener('click', () => copyText(text, copyAll)); head.append(copyAll);
  }
  body.append(head, bubble); row.append(avatar, body); chatLog.append(row);
  scrollChatToBottom(true);
  return {row, bubble, body, head};
}
async function sendMessage() {
  const prompt = code.value.trim();
  if (busy || !prompt) { if (!prompt) code.focus(); return; }
  if (prompt.length > 24000) { addMessage('assistant','Please keep your script or prompt under 24,000 characters.'); return; }
  busy = true; send.disabled = true; send.textContent = '…';
  const selectedTask = task.value;
  addMessage('user', prompt);
  code.value = '';
  const reply = addMessage('assistant');
  const status = document.createElement('div'); status.className = 'typing-status'; status.textContent = 'Thinking…'; reply.body.insertBefore(status, reply.bubble);
  const cursor = document.createElement('span'); cursor.className = 'typing-cursor'; reply.bubble.append(cursor);
  let full = '';
  let finishReason = '';
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Please sign in to ROBUX LAB before using ROBUX AI.');
    const response = await fetch('/api/assistant', {
      method: 'POST', headers: {'Content-Type':'application/json','Authorization':'Bearer ' + session.access_token},
      body: JSON.stringify({task:selectedTask, code:prompt, effort:effort.value, stream:true})
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(data.error || 'The AI request failed. Please try again.');
    }
    if (!response.body) throw new Error('Streaming is not supported by this browser. Please try again.');
    status.textContent = 'ROBUX AI is writing';
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const {value, done} = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, {stream:true});
      const events = buffer.split('\n\n'); buffer = events.pop() || '';
      for (const event of events) {
        for (const line of event.split('\n')) {
          if (!line.startsWith('data:')) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === '[DONE]') continue;
          let packet; try { packet = JSON.parse(payload); } catch { continue; }
          if (packet.error) throw new Error(packet.error);
          if (packet.meta) applyPlan(packet.meta.plan, packet.meta.used, packet.meta.limit);
          if (packet.finishReason) finishReason = packet.finishReason;
          if (packet.delta) {
            const followLatest = nearChatBottom();
            full += packet.delta;
            reply.bubble.textContent = full;
            reply.bubble.append(cursor);
            if (followLatest) scrollChatToBottom(true);
          }
        }
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      for (const line of buffer.split('\n')) {
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        let packet; try { packet = JSON.parse(payload); } catch { continue; }
        if (packet.error) throw new Error(packet.error);
        if (packet.finishReason) finishReason = packet.finishReason;
        if (packet.delta) full += packet.delta;
      }
    }
    if (!full.trim()) throw new Error('The AI returned an empty response. Please try again.');
    status.remove(); cursor.remove();
    renderAssistantMessage(reply.bubble, full);
    if (finishReason === 'length') {
      const note = document.createElement('p'); note.className = 'markdown-paragraph';
      note.textContent = 'The AI reached its output limit before finishing. Send “Continue the script from where you stopped. Do not repeat earlier code.” to get the remaining part.';
      reply.bubble.append(note);
    }
    const copyAll = document.createElement('button'); copyAll.type = 'button'; copyAll.className = 'copy-answer'; copyAll.textContent = 'Copy response';
    copyAll.addEventListener('click', () => copyText(full, copyAll)); reply.head.append(copyAll);
  } catch (error) {
    cursor.remove(); status.textContent = 'Something went wrong';
    reply.bubble.textContent = full ? `${full}

[Connection interrupted. Send another message to continue.]` : (error.message || 'Could not connect to ROBUX AI.');
  } finally {
    busy = false; send.disabled = false; send.textContent = '↑'; code.focus();
  }
}

send.addEventListener('click', sendMessage);
code.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); sendMessage(); } });
clearInput.addEventListener('click', () => { if (!busy) code.value = ''; code.focus(); });
newChat.addEventListener('click', () => {
  if (busy) return;
  chatLog.innerHTML = `<div class="welcome-card"><div class="welcome-mark">✦</div><h2>What are we creating today?</h2><p>I'm your Roblox scripting partner. Share code or describe an idea and we'll work through it together.</p><div class="suggestions"><button type="button" class="suggestion" data-prompt="Review this Luau script and suggest improvements: ">⌘ Review my script</button><button type="button" class="suggestion" data-prompt="Help me debug this Roblox Luau error: ">⚡ Fix a bug</button><button type="button" class="suggestion" data-prompt="Explain this Roblox Luau code in beginner-friendly steps: ">◉ Explain code</button><button type="button" class="suggestion" data-prompt="Help me build a Roblox system with scripts and Explorer placement: ">✧ Build a system</button><button type="button" class="suggestion" data-mode="model" data-prompt="Create a Roblox Studio model of: ">⬡ Model Your Prompt</button></div></div>`;
  code.value = ''; code.focus();
});
chatLog.addEventListener('click', event => {
  const button = event.target.closest('[data-prompt]');
  if (button && !busy) { if (button.dataset.mode) task.value = button.dataset.mode; code.value = button.dataset.prompt; code.focus(); }
});
