const task = document.getElementById('task');
const code = document.getElementById('code');
const analyze = document.getElementById('analyze');
const clear = document.getElementById('clear');
const answer = document.getElementById('answer');
const copy = document.getElementById('copy');
let lastAnswer = '';

analyze.addEventListener('click', async () => {
  const text = code.value.trim();
  if (!text) { answer.textContent = 'Paste a Luau script or describe what you want to build first.'; code.focus(); return; }
  if (text.length > 24000) { answer.textContent = 'Please keep your script or prompt under 24,000 characters.'; return; }
  analyze.disabled = true; analyze.textContent = '✦ THINKING...'; copy.disabled = true;
  answer.textContent = 'Reading your code and preparing suggestions...';
  try {
    const response = await fetch('/api/assistant', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({task:task.value, code:text})
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'The AI request failed. Please try again.');
    lastAnswer = String(data.answer || 'No response was returned.');
    answer.textContent = lastAnswer;
    copy.disabled = false;
  } catch (err) {
    answer.textContent = err.message || 'Could not connect to ROBLOX AI.';
  } finally {
    analyze.disabled = false; analyze.textContent = '✦ ANALYZE WITH AI';
  }
});
clear.addEventListener('click', () => { code.value=''; answer.innerHTML='<p class="placeholder">Your review, fixes, and explanations will appear here.</p>'; lastAnswer=''; copy.disabled=true; });
copy.addEventListener('click', async () => {
  if (!lastAnswer) return;
  try { await navigator.clipboard.writeText(lastAnswer); copy.textContent='COPIED!'; setTimeout(()=>copy.textContent='COPY',1600); }
  catch { copy.textContent='COPY FAILED'; }
});