const task = document.getElementById('task');
const effort = document.getElementById('effort');
const code = document.getElementById('code');
const send = document.getElementById('analyze');
const clearInput = document.getElementById('clear-input');
const newChat = document.getElementById('new-chat');
const chatLog = document.getElementById('chat-log');
const effortHint = document.getElementById('effort-hint');
let busy = false;

const effortLabels = {low:'Quick responses',medium:'Balanced reasoning',high:'Deeper analysis'};
effort.addEventListener('change', () => effortHint.textContent = effortLabels[effort.value] || 'Balanced reasoning');

function addMessage(role, text='') {
  const welcome = chatLog.querySelector('.welcome-card');
  if (welcome) welcome.remove();
  const row = document.createElement('article');
  row.className = `message ${role}`;
  const avatar = document.createElement('div'); avatar.className = 'message-avatar'; avatar.textContent = role === 'assistant' ? '✦' : 'You';
  const body = document.createElement('div'); body.className = 'message-body';
  const label = document.createElement('div'); label.className = 'message-label'; label.textContent = role === 'assistant' ? 'ROBUX AI' : 'YOU';
  const bubble = document.createElement('div'); bubble.className = 'bubble';
  bubble.textContent = text;
  body.append(label, bubble); row.append(avatar, body); chatLog.append(row); chatLog.scrollTop = chatLog.scrollHeight;
  return {row, bubble, body};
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
  try {
    const response = await fetch('/api/assistant', {
      method: 'POST', headers: {'Content-Type':'application/json'},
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
          if (packet.delta) {
            full += packet.delta;
            reply.bubble.textContent = full;
            reply.bubble.append(cursor);
            chatLog.scrollTop = chatLog.scrollHeight;
          }
        }
      }
    }
    if (!full.trim()) throw new Error('The AI returned an empty response. Please try again.');
    status.remove(); cursor.remove();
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
  chatLog.innerHTML = `<div class="welcome-card"><div class="welcome-mark">✦</div><h2>What are we creating today?</h2><p>I'm your Roblox scripting partner. Share code or describe an idea and we'll work through it together.</p><div class="suggestions"><button type="button" class="suggestion" data-prompt="Review this Luau script and suggest improvements: ">⌘ Review my script</button><button type="button" class="suggestion" data-prompt="Help me debug this Roblox Luau error: ">⚡ Fix a bug</button><button type="button" class="suggestion" data-prompt="Explain this Roblox Luau code in beginner-friendly steps: ">◉ Explain code</button><button type="button" class="suggestion" data-prompt="Help me build a Roblox system with scripts and Explorer placement: ">✧ Build a system</button></div></div>`;
  code.value = ''; code.focus();
});
chatLog.addEventListener('click', event => {
  const button = event.target.closest('[data-prompt]');
  if (button && !busy) { code.value = button.dataset.prompt; code.focus(); }
});
