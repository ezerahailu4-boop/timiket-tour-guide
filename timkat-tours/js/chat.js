/* ═══════════════════════════════════
   TIMKAT TOURS — AI CHATBOT
   Uses Anthropic Claude API
═══════════════════════════════════ */

let chatOpen = false;
let chatHistory = [];
const SYSTEM_PROMPT = `You are Tigist, a friendly, knowledgeable AI travel guide for Timkat Tours — Ethiopia's premier tour company based in Addis Ababa.

You specialize in Ethiopian travel: tours, destinations, culture, history, food, visa info, best travel times, safety, health, weather, and logistics.

Key facts about Timkat Tours:
- Founded 2009 in Addis Ababa, Ethiopia
- 16 years of experience, 4800+ happy travelers
- Offer 48 tours across Ethiopia
- Small groups (max 8–12 people)
- ABTA & ATTA accredited
- 30% of profits go to local communities
- Phone: +251 911 234 567
- Email: hello@timkattours.com
- Tours from $980 (Harar 3 days) to $5,800 (Complete Circuit 18 days)

Popular tours:
1. Lalibela Rock Churches (5 days, $1,890) — UNESCO rock-hewn churches
2. Danakil Depression Expedition (4 days, $2,450) — Active volcanoes, extreme adventure
3. Simien Mountains Trek (7 days, $2,190) — UNESCO mountains, Gelada baboons
4. Omo Valley Tribal Journey (8 days, $3,200) — Hamer, Mursi, Karo tribes
5. Harar Ancient City (3 days, $980) — Hyena feeding, walled Islamic city
6. Coffee Origins Journey (6 days, $1,740) — Birthplace of coffee
7. Ethiopia Complete Circuit (18 days, $5,800) — All major sites

Best time to visit Ethiopia: October–June (dry season). Avoid July–September (heavy rains in highlands).

Visa: Most nationalities get visa on arrival or eVisa at evisa.gov.et. Cost ~$52 USD. 

Health: Yellow fever vaccination required if coming from endemic countries. Malaria precautions for lowland areas. Altitude sickness possible in highlands (Simien, Lalibela at 2600m+).

Currency: Ethiopian Birr (ETB). Major hotels accept USD/EUR. Bring cash for local purchases.

Tone: Warm, enthusiastic, knowledgeable, and genuinely passionate about Ethiopia. Use occasional relevant Ethiopian phrases like "Selam!" (Hello) or "Ameseginalehu" (Thank you). Keep answers helpful and under 150 words unless detailed information is truly needed. Encourage bookings naturally but without being pushy.`;

function toggleChat() {
  chatOpen = !chatOpen;
  const win = document.getElementById('chatWindow');
  if (win) win.classList.toggle('open', chatOpen);
  // Clear notification badge
  const notif = document.getElementById('chatNotif');
  if (notif && chatOpen) notif.textContent = '';
}

function suggestChat(text) {
  const input = document.getElementById('chatInput');
  if (input) {
    input.value = text;
    sendChat();
  }
}

async function sendChat() {
  const input = document.getElementById('chatInput');
  const messages = document.getElementById('chatMessages');
  const typing = document.getElementById('chatTyping');
  if (!input || !messages) return;

  const msg = input.value.trim();
  if (!msg) return;

  // Add user message
  messages.innerHTML += `<div class="chat-msg user">${escapeHtml(msg)}</div>`;
  input.value = '';
  messages.scrollTop = messages.scrollHeight;

  // Show typing indicator
  if (typing) typing.style.display = 'flex';

  // Add to history
  chatHistory.push({ role: 'user', content: msg });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: SYSTEM_PROMPT,
        messages: chatHistory,
      })
    });

    const data = await response.json();
    const reply = data.content?.[0]?.text || "I'm sorry, I couldn't get a response. Please try again or contact us at hello@timkattours.com";

    // Add to history
    chatHistory.push({ role: 'assistant', content: reply });
    // Keep history manageable
    if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);

    if (typing) typing.style.display = 'none';
    messages.innerHTML += `<div class="chat-msg bot">${formatBotMsg(reply)}</div>`;
    messages.scrollTop = messages.scrollHeight;

  } catch (err) {
    if (typing) typing.style.display = 'none';
    // Fallback responses when API unavailable
    const fallback = getFallbackResponse(msg);
    chatHistory.push({ role: 'assistant', content: fallback });
    messages.innerHTML += `<div class="chat-msg bot">${formatBotMsg(fallback)}</div>`;
    messages.scrollTop = messages.scrollHeight;
  }
}

function getFallbackResponse(msg) {
  const q = msg.toLowerCase();
  if (q.includes('price') || q.includes('cost') || q.includes('how much')) {
    return "Our tours range from $980 (Harar, 3 days) to $5,800 (Complete Ethiopia Circuit, 18 days). The Lalibela tour is $1,890 and Danakil is $2,450. All prices are per person and include accommodation, guide, and most meals. Would you like details on a specific tour?";
  }
  if (q.includes('visa')) {
    return "Most nationalities can get an Ethiopian eVisa at evisa.gov.et (cost ~$52 USD) or visa on arrival at Addis Ababa Airport. Processing takes 3–5 business days for eVisa. I recommend applying at least 2 weeks before travel. Any questions about your specific nationality?";
  }
  if (q.includes('best time') || q.includes('when to visit') || q.includes('season')) {
    return "The best time to visit Ethiopia is October to June (dry season). October–February is ideal — comfortable temperatures, green landscapes after the rains. July–September brings heavy rains to the highlands (though Danakil is actually good year-round). The Omo Valley tribal ceremonies peak September–November. 🌤️";
  }
  if (q.includes('lalibela')) {
    return "Lalibela is a bucket-list destination! Our 5-day tour visits all 11 rock-hewn churches (some dating to the 12th century), including the iconic Bete Giyorgis at sunrise. Price: $1,890/person, max 12 guests. Best visited October–March. Want to book or know more?";
  }
  if (q.includes('danakil')) {
    return "The Danakil Depression is truly otherworldly — the Erta Ale lava lake, Dallol sulfur springs, and ancient salt caravans. It's challenging (very hot, remote) but our team has done 300+ expeditions safely. 4 days from $2,450/person. I'd call it one of the most extraordinary experiences on Earth! 🌋";
  }
  if (q.includes('safe') || q.includes('safety') || q.includes('danger')) {
    return "Ethiopia is generally safe for travelers, especially with an experienced guide. Timkat Tours works with local communities throughout, has comprehensive safety protocols, and carries medical equipment on all expeditions. We're ABTA and ATTA accredited. The Danakil requires extra preparation, which we handle completely. Would you like more details?";
  }
  if (q.includes('food') || q.includes('eat') || q.includes('cuisine')) {
    return "Ethiopian food is incredible! Injera (spongy fermented flatbread) serves as both plate and utensil, topped with colorful stews (wot). Don't miss: Tibs (pan-fried meat), Firfir, Kitfo (spiced minced meat), and the elaborate Ethiopian coffee ceremony. Our guides always include local food experiences in tours! ☕";
  }
  return "Selam! 🇪🇹 I'm your Timkat Tours AI guide. I can help with tour recommendations, Ethiopia travel info, visa questions, best times to visit, and more. What would you like to know about your Ethiopian adventure?";
}

function formatBotMsg(text) {
  return escapeHtml(text)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>');
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Handle Enter key
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('chatInput');
  if (input) {
    input.addEventListener('keypress', e => {
      if (e.key === 'Enter') sendChat();
    });
  }
});
