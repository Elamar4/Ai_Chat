// Global Elementlər
const inputField = document.getElementById('inputField');
const sendBtn = document.getElementById('sendBtn');
const messagesArea = document.getElementById('messagesArea');
const starsContainer = document.getElementById('starsContainer');

// *** Yazma timerini və statusunu idarə etmək üçün dəyişənlər ***
let typingTimer = null;
let isBotTyping = false;

// --- 1. KÖMƏKÇİ VƏ UI FUNKSİYALARI ---

/**
 * Cari vaxtı formatlama funksiyası
 */
function getTime() {
    const now = new Date();
    return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

/**
 * Chat Mesajı üçün element yaradan köməkçi funksiya.
 */
function createMessageElements(text, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'ai'}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = isUser ? '👨‍💻' : 'AI';

    const content = document.createElement('div');
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.innerHTML = text;

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = getTime();

    content.appendChild(bubble);
    content.appendChild(time);

    if (!isUser) {
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
    } else {
        messageDiv.appendChild(content);
        messageDiv.appendChild(avatar);
    }

    return { messageDiv, bubble, time, content };
}

/**
 * Normal Mesaj Əlavə Etmə Funksiyası (İstifadəçi mesajları üçün)
 */
function addMessage(text, isUser) {
    const { messageDiv } = createMessageElements(text, isUser);
    messagesArea.appendChild(messageDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;
}


/**
 * Yazma prosesini tamamlayır (həm normal, həm də dayandırıldıqda)
 */
function finishTyping(fullText, textSpan, time) {
    if (typingTimer) clearTimeout(typingTimer);

    if (textSpan.textContent.length < fullText.length) {
        textSpan.textContent = fullText;
    }

    time.textContent = getTime();
    time.style.opacity = 1;

    isBotTyping = false;
    updateSendButton('send');
    sendBtn.disabled = false;
    inputField.focus();
}

/**
 * Hərfləri Bir-Bir Yazan Typewriter Funksiyası (AI cavabları üçün)
 */
function addTypewriterMessage(fullText) {
    const { messageDiv, bubble, time } = createMessageElements('', false);

    bubble.innerHTML = '';
    const textSpan = document.createElement('span');
    bubble.appendChild(textSpan);
    time.style.opacity = 0;

    messagesArea.appendChild(messageDiv);
    messagesArea.scrollTop = messagesArea.scrollHeight;

    let i = 0;
    const speed = 15;

    isBotTyping = true;
    updateSendButton('stop');
    sendBtn.disabled = false;

    function type() {
        if (!isBotTyping) {
            finishTyping(fullText, textSpan, time);
            return;
        }

        if (i < fullText.length) {
            textSpan.textContent += fullText.charAt(i);
            i++;
            messagesArea.scrollTop = messagesArea.scrollHeight;
            typingTimer = setTimeout(type, speed);
        } else {
            finishTyping(fullText, textSpan, time);
        }
    }

    type();
}


/**
 * "Yazır..." indikatorunu göstərir
 */
function showTypingIndicator() {
    const { messageDiv: indicatorWrapper, content } = createMessageElements('...', false);

    indicatorWrapper.id = 'typingIndicator';

    const indicator = document.createElement('div');
    indicator.className = 'typing-indicator';
    indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';

    content.innerHTML = '';
    content.appendChild(indicator);

    messagesArea.appendChild(indicatorWrapper);
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

/**
 * "Yazır..." indikatorunu silir
 */
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

/**
 * GÖNDƏR düyməsinin ikonunu və stilini dəyişir.
 */
function updateSendButton(mode) {
    if (mode === 'stop') {
        sendBtn.classList.add('stop-mode');
        sendBtn.innerHTML = '◼';
    } else { // 'send'
        sendBtn.classList.remove('stop-mode');
        sendBtn.innerHTML = '→';
    }
}


// --- 2. KOSMOS FONU FUNKSİYALARI (STATİK Ulduzlar) ---

/**
 * Ulduzları avtomatik yaradan funksiya (Statik olaraq 150 ulduz yaradır).
 */
function createStars(starCount = 150) {
    if (!starsContainer) return;

    starsContainer.style.backgroundImage = '';

    let starGradients = [];

    for (let i = 0; i < starCount; i++) {
        const size = Math.random() * 2.5 + 1;
        const x = Math.random() * 100;
        const y = Math.random() * 100;

        const color = Math.random() > 0.4 ? 'var(--text-main)' : 'var(--neon-green)';

        const newStar = `radial-gradient(${size}px ${size}px at ${x}% ${y}%, ${color}, rgba(0,0,0,0) 70%)`;

        starGradients.push(newStar);
    }

    starsContainer.style.backgroundImage = starGradients.join(', ');
    starsContainer.style.backgroundSize = '100% 100%';
}


// --- 3. ƏSAS CHAT VƏ KLİKLƏMƏ FUNKSİYALARI ---

/**
 * Yazmanı dayandırmaq funksiyası (Stop düyməsinə basıldıqda)
 */
function stopTyping() {
    if (typingTimer) {
        clearTimeout(typingTimer);
        typingTimer = null;
    }

    isBotTyping = false;

    updateSendButton('send');
    sendBtn.disabled = false;
    inputField.focus();
}

/**
 * Mesaj göndərmə prosesi (API simulyasiyası)
 */
function sendMessage() {
    if (isBotTyping) {
        stopTyping();
        return;
    }

    const text = inputField.value.trim();
    if (!text) return;

    const cleanText = text.replace(/(\r\n|\n|\r)/gm, " ");

    addMessage(cleanText, true);

    inputField.value = '';
    inputField.style.height = 'auto';
    sendBtn.disabled = true;

    showTypingIndicator();

    // API Çağırışı simulyasiyası
    fetch('/Chat/Chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userMessage: cleanText })
    })
        .then(res => {
            if (!res.ok) throw new Error(`HTTP xətası: status ${res.status}`);
            return res.json();
        })
        .then(data => {
            removeTypingIndicator();

            let botReply = data.botReply || `[Sistem Mesajı]: Sorğunuz qəbul edildi. Neon Grid verilənləri emal edir.`;

            const cleanBotReply = typeof botReply === 'string' ? botReply.replace(/(\r\n|\n|\r)/gm, " ") : botReply;

            addTypewriterMessage(cleanBotReply);
        })
        .catch(err => {
            removeTypingIndicator();
            isBotTyping = false;
            updateSendButton('send');
            addMessage(`[ERROR]: Əlaqə kəsildi. Neon Grid offline. ${err.message}`, false);
            sendBtn.disabled = false;
            console.error("API xətası:", err);
            inputField.focus();
        });
}


// --- 4. HADİSƏ DİNLƏYİCİLƏRİ VƏ İLKİN BAŞLANIŞ ---

sendBtn.addEventListener('click', sendMessage);

inputField.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtn.disabled) {
            sendMessage();
        }
    }
});

inputField.addEventListener('input', () => {
    inputField.style.height = 'auto';
    inputField.style.height = Math.min(inputField.scrollHeight, 120) + 'px';
});

// Səhifə yükləndikdə
window.addEventListener('load', () => {
    // Ulduzları yarat
    createStars();

    updateSendButton('send');

    const initialMessageElement = messagesArea.querySelector('.message.ai.initial-message .message-bubble');
    if (initialMessageElement) {
        const initialMessage = initialMessageElement.textContent.trim();
        messagesArea.innerHTML = '';
        sendBtn.disabled = true;
        addTypewriterMessage(initialMessage);
    }
});