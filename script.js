// ========================
// script.js — Groq API Integration (ONLY AI, NO FALLBACKS)
// ========================

// ⚠️ ВАЖНО: Замените на ваш РАБОЧИЙ API ключ от Groq
// Получить здесь: https://console.groq.com/keys
const GROQ_API_KEY = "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"; // <-- ВСТАВЬТЕ РАБОЧИЙ КЛЮЧ
const GROQ_MODEL = "llama3-70b-8192"; // или "mixtral-8x7b-32768", "llama3-8b-8192"
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

let knowledgeText = "";
let isKnowledgeReady = false;
let isWaitingResponse = false;

// DOM элементы
let chatModal, chatMessagesArea, chatInput, sendBtn, closeChat, widgetBtn;

// ========================
// 1. Загрузка базы знаний из info.txt
// ========================
async function loadKnowledge() {
  try {
    const response = await fetch('info.txt', { cache: "no-store" });
    if (response.ok) {
      knowledgeText = await response.text();
      console.log('✅ База знаний info.txt загружена, длина:', knowledgeText.length);
    } else {
      console.warn('⚠️ info.txt не найден, использую встроенную базу');
      knowledgeText = `КОМПАНИЯ: buildbro.kz
МИССИЯ: Автоматизация продаж через ИИ в мессенджерах (WhatsApp и Telegram)

УСЛУГИ:
- Внедрение ИИ-менеджеров в WhatsApp
- Внедрение ИИ-ассистентов в Telegram
- Обучение ИИ на базе данных компании
- Интеграция с Google Таблицами

ПРЕИМУЩЕСТВА:
- ИИ отвечает 24/7 без выходных
- Первый ответ за 2 секунды
- Понимает естественный язык клиентов
- Обрабатывает тысячи диалогов одновременно
- Не требует зарплаты, отпусков и больничных
- Настройка и обучение занимает 1-2 дня
- Экономия до 80% на отделе продаж

ЦЕНЫ:
- Разработка: от 40 000 тенге (разовая оплата)
- Абонентская плата: 9 000 тенге/мес

КОНТАКТЫ:
- WhatsApp: +7 (775) 002-76-60
- Время работы поддержки: 24/7

КЕЙСЫ:
- Стоматология ArlanMed: +30% конверсии, 150+ записей за месяц
- Строительная компания "АстанаСтрой": +40% продаж
- Образовательный центр "SkillHub": +50% записи

ПРОЦЕСС ВНЕДРЕНИЯ:
1. Сбор данных о бизнесе клиента
2. Обучение нейросети на базе знаний (2-24 часа)
3. Тестирование на реальных вопросах
4. Запуск в Telegram и/или WhatsApp
5. Мониторинг и постоянное сопровождение`;
    }
    isKnowledgeReady = true;
  } catch (error) {
    console.error('❌ Ошибка загрузки info.txt:', error);
    knowledgeText = "buildbro.kz — автоматизация продаж через ИИ в мессенджерах. Контакты: +7 (775) 002-76-60";
    isKnowledgeReady = true;
  }
}

// ========================
// 2. Запрос к Groq API (ТОЛЬКО ИИ)
// ========================
async function getGroqResponse(userMessage, retryCount = 0) {
  // Проверка готовности базы знаний
  if (!isKnowledgeReady) {
    return "🔧 Загружаю базу знаний, пожалуйста, подождите секунду...";
  }

  // Проверка API ключа
  if (!GROQ_API_KEY || GROQ_API_KEY === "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" && GROQ_API_KEY.length < 20) {
    return "❌ Ошибка: API ключ Groq не настроен. Пожалуйста, получите рабочий ключ на console.groq.com и вставьте его в файл script.js";
  }

  const systemPrompt = `Ты — профессиональный ИИ-ассистент компании buildbro.kz. Твоя задача — отвечать на вопросы клиентов ТОЛЬКО на основе предоставленной базы знаний.

БАЗА ЗНАНИЙ buildbro.kz:
${knowledgeText}

ПРАВИЛА ОТВЕТОВ:
1. Отвечай строго и исключительно на основе информации из базы знаний выше
2. Если вопрос не относится к базе знаний или информации нет — вежливо скажи: "Извините, у меня нет этой информации. Пожалуйста, свяжитесь с нами в WhatsApp: +7 (775) 002-76-60"
3. Будь дружелюбным, профессиональным и используй эмодзи где уместно
4. Отвечай на русском языке
5. Пиши кратко, по делу, используй списки если нужно
6. НИКОГДА не представляйся и не здоровайся повторно — приветствие уже было показано. Сразу отвечай по существу вопроса.

ОТВЕЧАЙ ТОЛЬКО НА ОСНОВЕ БАЗЫ ЗНАНИЙ. НИКАКИХ ДРУГИХ ИСТОЧНИКОВ.`;

  try {
    console.log(`🔄 Отправка запроса к Groq API (попытка ${retryCount + 1})...`);
    
    const response = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.3,
        max_tokens: 800,
        top_p: 0.9
      })
    });

    // Обработка ошибок HTTP
    if (!response.ok) {
      const errorText = await response.text();
      console.error(`❌ Groq API ошибка ${response.status}:`, errorText);
      
      if (response.status === 401) {
        return "❌ Ошибка авторизации: API ключ Groq недействителен. Пожалуйста, проверьте ключ в настройках и получите новый на console.groq.com";
      }
      if (response.status === 429) {
        if (retryCount < 2) {
          await new Promise(r => setTimeout(r, 2000));
          return getGroqResponse(userMessage, retryCount + 1);
        }
        return "⏳ Превышен лимит запросов к Groq API. Пожалуйста, подождите минуту и попробуйте снова.";
      }
      if (response.status === 403) {
        return "❌ Доступ запрещён. Проверьте API ключ и убедитесь, что у вас есть доступ к модели " + GROQ_MODEL;
      }
      
      return `❌ Ошибка Groq API (${response.status}). Пожалуйста, попробуйте позже или свяжитесь с поддержкой.`;
    }

    const data = await response.json();
    
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      console.error('❌ Неожиданный формат ответа Groq:', data);
      return "❌ Получен некорректный ответ от ИИ. Пожалуйста, попробуйте снова.";
    }
    
    const answer = data.choices[0].message.content;
    console.log('✅ Успешный ответ от Groq');
    return answer;

  } catch (error) {
    console.error('❌ Ошибка при вызове Groq API:', error);
    
    if (retryCount < 1) {
      console.log('🔄 Повторная попытка через 1 секунду...');
      await new Promise(r => setTimeout(r, 1000));
      return getGroqResponse(userMessage, retryCount + 1);
    }
    
    return `❌ Ошибка соединения с Groq API: ${error.message}. Проверьте интернет-соединение и настройки CORS.`;
  }
}

// ========================
// 3. UI функции чата
// ========================
function addMessage(text, isUser = false) {
  const div = document.createElement('div');
  div.className = `chat-message ${isUser ? 'user' : 'bot'}`;
  div.innerHTML = text.replace(/\n/g, '<br>');
  chatMessagesArea.appendChild(div);
  chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
  return div;
}

function showTypingIndicator() {
  if (document.getElementById('widgetTyping')) return;
  const typingDiv = document.createElement('div');
  typingDiv.className = 'typing-indicator';
  typingDiv.id = 'widgetTyping';
  typingDiv.innerHTML = '<span></span><span></span><span></span>';
  chatMessagesArea.appendChild(typingDiv);
  chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
}

function hideTypingIndicator() {
  const el = document.getElementById('widgetTyping');
  if (el) el.remove();
}

async function sendMessageHandler() {
  const message = chatInput.value.trim();
  if (!message || isWaitingResponse) return;

  // Добавляем сообщение пользователя
  addMessage(message, true);
  chatInput.value = '';
  isWaitingResponse = true;
  showTypingIndicator();

  try {
    // Получаем ответ от Groq AI
    const answer = await getGroqResponse(message);
    hideTypingIndicator();
    addMessage(answer, false);
  } catch (error) {
    console.error('Send error:', error);
    hideTypingIndicator();
    addMessage("❌ Произошла непредвиденная ошибка. Пожалуйста, попробуйте позже или напишите нам в WhatsApp: +7 (775) 002-76-60", false);
  } finally {
    isWaitingResponse = false;
    chatInput.focus();
  }
}

// ========================
// 4. Инициализация чата
// ========================
async function initChat() {
  // Получаем элементы
  chatModal = document.getElementById('chatModal');
  chatMessagesArea = document.getElementById('chatMessagesArea');
  chatInput = document.getElementById('chatInput');
  sendBtn = document.getElementById('sendChatBtn');
  closeChat = document.getElementById('closeChatBtn');
  widgetBtn = document.getElementById('chatWidgetBtn');

  if (!chatModal || !chatMessagesArea) {
    console.error('❌ Элементы чата не найдены в DOM');
    return;
  }

  // Загружаем базу знаний
  await loadKnowledge();

  // Добавляем приветственное сообщение один раз при инициализации
  if (chatMessagesArea.children.length === 0) {
    addMessage("Привет! 👋 Я ИИ-ассистент BuildBro.kz. Задайте любой вопрос — отвечу быстро и по делу 🚀", false);
  }

  // Обработчики событий
  widgetBtn?.addEventListener('click', () => {
    chatModal.classList.add('open');
    chatInput.focus();
  });

  closeChat?.addEventListener('click', () => {
    chatModal.classList.remove('open');
  });

  sendBtn?.addEventListener('click', sendMessageHandler);

  chatInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessageHandler();
    }
  });

  // Закрытие при клике вне
  document.addEventListener('click', (e) => {
    if (chatModal.classList.contains('open') && 
        !chatModal.contains(e.target) && 
        !widgetBtn?.contains(e.target)) {
      chatModal.classList.remove('open');
    }
  });

  console.log('✅ Чат-бот инициализирован с Groq AI');
  console.log('📊 Модель:', GROQ_MODEL);
  console.log('🔑 API Key:', GROQ_API_KEY ? `${GROQ_API_KEY.substring(0, 10)}...` : 'НЕ ЗАДАН');
}

// Запуск при загрузке страницы
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initChat);
} else {
  initChat();
}