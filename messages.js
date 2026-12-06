import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm";

const SUPABASE_URL = "https://bjrvcnkjeplqwitznqpk.supabase.co";
const SUPABASE_PUBLIC_KEY = "sb_publishable_mQ1Awgg3fdvdK832XFQPVw_Hr4rULYy";
const OWNER_EMAIL = "localscript.dev@gmail.com";
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, {
  auth: { flowType: "pkce", autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
});

const $ = (id) => document.getElementById(id);
const contactForm = $("contact-form");
const contactStatus = $("contact-status");
const ownerForm = $("owner-form");
const ownerStatus = $("owner-status");
const authArea = $("owner-auth");
const inboxArea = $("inbox-area");
const inboxList = $("inbox-list");
let channel = null;
let verifying = false;

function status(el, text, bad = false) { el.textContent = text; el.style.color = bad ? "#ff7b83" : "#a1a1b1"; }
function setBusy(form, busy) { form.querySelectorAll("button").forEach((b) => { b.disabled = busy; }); }
function showInbox(show) { authArea.hidden = show; inboxArea.hidden = !show; }
function safeDate(value) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "Date unavailable" : d.toLocaleString(); }

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const f = new FormData(contactForm);
  if (String(f.get("company") || "").trim()) return;
  const payload = {
    name: String(f.get("name") || "").trim().slice(0, 80),
    email: String(f.get("email") || "").trim().slice(0, 254),
    subject: String(f.get("subject") || "").trim().slice(0, 120),
    message: String(f.get("message") || "").trim().slice(0, 4000)
  };
  if (!payload.name || !payload.email || !payload.subject || payload.message.length < 5 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    status(contactStatus, "Please check your details. Use a valid email and a message of at least 5 characters.", true);
    return;
  }
  const button = contactForm.querySelector("button[type=submit]");
  button.disabled = true;
  status(contactStatus, "Sending...");
  try {
    const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...payload, company: String(f.get("company") || "") }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.error || "Contact submission failed.");
    contactForm.reset();
    status(contactStatus, "Message sent successfully. Thank you for contacting ROBUX LAB!");
  } catch {
    status(contactStatus, "Could not send your message. Please try again in a moment.", true);
  } finally { button.disabled = false; }
});

ownerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = String(new FormData(ownerForm).get("password") || "");
  if (password.length < 12) { status(ownerStatus, "Use a password with at least 12 characters.", true); return; }
  setBusy(ownerForm, true); status(ownerStatus, "Signing in...");
  const { data, error } = await supabase.auth.signInWithPassword({ email: OWNER_EMAIL, password });
  setBusy(ownerForm, false);
  if (error) { status(ownerStatus, "Sign-in failed. Check your password, or create the owner account first.", true); return; }
  await verifyOwner(data.user);
});

$("owner-signup").addEventListener("click", async () => {
  const password = String(new FormData(ownerForm).get("password") || "");
  if (password.length < 12) { status(ownerStatus, "Create a password with at least 12 characters first.", true); return; }
  setBusy(ownerForm, true); status(ownerStatus, "Creating the owner account...");
  const { data, error } = await supabase.auth.signUp({ email: OWNER_EMAIL, password, options: { emailRedirectTo: "https://robux-lab-five.vercel.app/messages.html" } });
  setBusy(ownerForm, false);
  if (error) { status(ownerStatus, "Account creation failed. If the account already exists, sign in instead.", true); return; }
  if (data.session && data.user) await verifyOwner(data.user);
  else status(ownerStatus, "Account request received. Check your email for the confirmation link, then return here and sign in.");
});

async function verifyOwner(user) {
  if (verifying) return;
  verifying = true;
  try {
    if (!user || String(user.email || "").toLowerCase() !== OWNER_EMAIL) {
      await supabase.auth.signOut(); showInbox(false);
      status(ownerStatus, "This account is not authorized for the owner inbox.", true); return;
    }
    showInbox(true); status(ownerStatus, ""); await loadMessages();
    if (channel) await supabase.removeChannel(channel);
    channel = supabase.channel("robux-lab-owner-inbox")
      .on("postgres_changes", { event: "*", schema: "public", table: "contact_messages" }, () => loadMessages())
      .subscribe();
  } finally { verifying = false; }
}

async function loadMessages() {
  status($("inbox-status"), "Loading messages...");
  const { data, error } = await supabase.from("contact_messages")
    .select("id,name,email,subject,message,created_at,read_at")
    .order("created_at", { ascending: false }).limit(100);
  if (error) { status($("inbox-status"), "Could not load the inbox. Please sign in again.", true); return; }
  $("inbox-count").textContent = data.length + (data.length === 1 ? " message" : " messages");
  inboxList.replaceChildren();
  if (!data.length) {
    const empty = document.createElement("div"); empty.className = "msg-empty";
    empty.textContent = "Your inbox is empty. New visitor messages will appear here."; inboxList.append(empty);
  }
  for (const item of data) {
    const card = document.createElement("article"); card.className = "msg-item" + (item.read_at ? "" : " unread");
    const head = document.createElement("div"); head.className = "msg-item-head";
    const titleWrap = document.createElement("div"); const title = document.createElement("h3"); title.textContent = item.subject;
    const meta = document.createElement("small"); meta.textContent = item.name + " · " + safeDate(item.created_at);
    titleWrap.append(title, meta); head.append(titleWrap); card.append(head);
    const email = document.createElement("p"); const emailLink = document.createElement("a");
    emailLink.href = "mailto:" + encodeURIComponent(item.email); emailLink.textContent = item.email; email.append(emailLink);
    const body = document.createElement("p"); body.textContent = item.message; card.append(email, body);
    if (!item.read_at) {
      const read = document.createElement("button"); read.className = "msg-secondary"; read.type = "button"; read.textContent = "MARK AS READ";
      read.addEventListener("click", async () => {
        read.disabled = true;
        const { error: updateError } = await supabase.from("contact_messages").update({ read_at: new Date().toISOString() }).eq("id", item.id);
        if (updateError) { read.disabled = false; status($("inbox-status"), "Could not update this message.", true); }
        else await loadMessages();
      });
      card.append(read);
    }
    inboxList.append(card);
  }
  status($("inbox-status"), "Inbox updated.");
}

$("refresh-inbox").addEventListener("click", loadMessages);
$("owner-signout").addEventListener("click", async () => {
  if (channel) { await supabase.removeChannel(channel); channel = null; }
  await supabase.auth.signOut(); showInbox(false); ownerForm.reset();
  ownerForm.elements.email.value = OWNER_EMAIL; status(ownerStatus, "Signed out.");
});
supabase.auth.getSession().then(({ data }) => { if (data.session) verifyOwner(data.session.user); });
supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" && session) setTimeout(() => verifyOwner(session.user), 0);
  if (event === "SIGNED_OUT") { if (channel) supabase.removeChannel(channel); channel = null; showInbox(false); }
});
