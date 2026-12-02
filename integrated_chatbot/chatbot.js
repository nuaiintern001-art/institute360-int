
/* =====================================================
   INSTITUTE 360 — PREMIUM AI CHATBOT
   Streaming, Markdown, Copy, Regenerate and New Chat
===================================================== */

const API_URL = "http://127.0.0.1:8000/api/chat";

/* HTML ELEMENTS */

const toggleButton = document.getElementById("chatbot-toggle");
const closeButton = document.getElementById("chatbot-close");
const newChatButton = document.getElementById("chatbot-new");
const chatWindow = document.getElementById("chatbot-window");
const chatForm = document.getElementById("chatbot-form");
const chatInput = document.getElementById("chatbot-input");
const sendButton = document.getElementById("chatbot-send");
const messagesContainer = document.getElementById("chatbot-messages");

/* CHAT STATE */

let conversationId = null;
let conversationHistory = [];
let isWaiting = false;
let lastUserMessage = "";


/* =====================================================
   OPEN AND CLOSE CHATBOT
===================================================== */

toggleButton.addEventListener("click", () => {
    chatWindow.classList.remove("chatbot-hidden");
    toggleButton.style.display = "none";
    chatInput.focus();
});

closeButton.addEventListener("click", () => {
    chatWindow.classList.add("chatbot-hidden");
    toggleButton.style.display = "flex";
});


/* =====================================================
   WELCOME SCREEN
===================================================== */

function showWelcomeScreen() {

    messagesContainer.innerHTML = `
        <div class="chatbot-welcome">

            <div class="welcome-icon">✦</div>

            <h2>Hello! Welcome to Institute 360</h2>

            <p>
                I'm your AI assistant. Ask me anything!
                I can help with learning, programming,
                technology, writing and everyday questions.
            </p>

        </div>

        <div class="chatbot-suggestions">

            <button class="suggestion-btn">
                What can you help me with?
            </button>

            <button class="suggestion-btn">
                Explain Artificial Intelligence.
            </button>

            <button class="suggestion-btn">
                Tell me something interesting.
            </button>

        </div>
    `;
}

showWelcomeScreen();


/* =====================================================
   NEW CHAT
===================================================== */

newChatButton.addEventListener("click", () => {

    if (isWaiting) return;

    conversationId = null;
    conversationHistory = [];
    lastUserMessage = "";

    showWelcomeScreen();

    chatInput.value = "";
    chatInput.focus();
});


/* =====================================================
   SAFE HTML ESCAPING
===================================================== */

function escapeHTML(text) {

    return String(text).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}


/* =====================================================
   MARKDOWN RESPONSE FORMATTING
===================================================== */

function renderMarkdown(text) {

    if (
        typeof marked === "undefined" ||
        typeof DOMPurify === "undefined"
    ) {
        return escapeHTML(text).replace(/\n/g, "<br>");
    }

    const html = marked.parse(text, {
        breaks: true,
        gfm: true
    });

    return DOMPurify.sanitize(html, {
        USE_PROFILES: { html: true }
    });
}


/* =====================================================
   DISPLAY MESSAGE
===================================================== */

function addMessage(content, sender) {

    const message = document.createElement("div");

    message.className =
        sender === "user"
            ? "user-message"
            : "bot-message";

    message.textContent = content;

    messagesContainer.appendChild(message);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;

    return message;
}


/* =====================================================
   TYPING INDICATOR
===================================================== */

function showTypingIndicator() {

    const typing = document.createElement("div");

    typing.className = "bot-message typing-indicator";

    typing.innerHTML = `
        <span></span>
        <span></span>
        <span></span>
    `;

    messagesContainer.appendChild(typing);

    messagesContainer.scrollTop =
        messagesContainer.scrollHeight;

    return typing;
}


/* =====================================================
   COPY AND REGENERATE BUTTONS
===================================================== */

function addMessageActions(messageElement, messageText) {

    const actions = document.createElement("div");

    actions.className = "chat-message-actions";

    /* COPY BUTTON */

    const copyButton = document.createElement("button");

    copyButton.type = "button";
    copyButton.className = "chat-action-btn";
    copyButton.textContent = "Copy";
    copyButton.title = "Copy AI response";

    copyButton.addEventListener("click", async () => {

        try {

            await navigator.clipboard.writeText(messageText);

            copyButton.textContent = "Copied!";

            setTimeout(() => {
                copyButton.textContent = "Copy";
            }, 1500);

        } catch (error) {

            console.error("Copy error:", error);

            copyButton.textContent = "Copy unavailable";
        }
    });

    /* REGENERATE BUTTON */

    const regenerateButton = document.createElement("button");

    regenerateButton.type = "button";
    regenerateButton.className = "chat-action-btn";
    regenerateButton.textContent = "↻ Regenerate";
    regenerateButton.title = "Generate another response";

    regenerateButton.addEventListener("click", () => {
        regenerateResponse();
    });

    actions.appendChild(copyButton);
    actions.appendChild(regenerateButton);

    messageElement.appendChild(actions);
}


/* =====================================================
   STREAMING RESPONSE READER
===================================================== */

async function processStream(response, botMessage) {

    if (!response.body) {
        throw new Error("Streaming is not supported by this browser.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let fullReply = "";

    async function processLine(line) {

        if (!line.trim()) return;

        const event = JSON.parse(line);

        /* Conversation ID */

        if (event.type === "start") {

            conversationId = event.conversation_id;

        }

        /* AI token */

        else if (event.type === "token") {

            if (event.content) {

                fullReply += event.content;

                // Remove typing animation after the first token.
                botMessage.classList.remove("typing-indicator");

                // Show streaming text while the AI is generating.
                botMessage.textContent = fullReply;

                messagesContainer.scrollTop =
                    messagesContainer.scrollHeight;
            }
        }

        /* Error */

        else if (event.type === "error") {

            throw new Error(event.content);
        }
    }

    while (true) {

        const result = await reader.read();

        if (result.done) break;

        buffer += decoder.decode(result.value, {
            stream: true
        });

        const lines = buffer.split("\n");

        buffer = lines.pop();

        for (const line of lines) {
            await processLine(line);
        }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
        await processLine(buffer);
    }

    return fullReply;
}


/* =====================================================
   SEND MESSAGE
===================================================== */

async function sendMessage(messageText, isRegenerate = false) {

    const message = messageText.trim();

    if (!message || isWaiting) return;

    /* Remove welcome screen */

    const welcome = messagesContainer.querySelector(
        ".chatbot-welcome"
    );

    const suggestions = messagesContainer.querySelector(
        ".chatbot-suggestions"
    );

    if (welcome) welcome.remove();
    if (suggestions) suggestions.remove();

    /* Add user message */

    if (!isRegenerate) {

        addMessage(message, "user");

        conversationHistory.push({
            role: "user",
            content: message
        });

        lastUserMessage = message;
    }

    /* Disable input */

    isWaiting = true;

    sendButton.disabled = true;
    chatInput.disabled = true;

    const botMessage = showTypingIndicator();

    try {

        /* Send request to FastAPI */

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                conversation_id: conversationId,

                message: message,

                conversation_history:
                    conversationHistory.slice(-6, -1)

            })

        });

        if (!response.ok) {

            throw new Error(
                "Backend error: " + response.status
            );
        }

        /* Read streaming response */

        let fullReply = await processStream(
            response,
            botMessage
        );

        if (!fullReply.trim()) {

            fullReply =
                "I couldn't generate a response. Please try again.";
        }

        /* Render final Markdown */

        botMessage.classList.remove("typing-indicator");

        botMessage.innerHTML = renderMarkdown(fullReply);

        /* Save conversation */

        conversationHistory.push({
            role: "assistant",
            content: fullReply
        });

        /* Add copy and regenerate controls */

        addMessageActions(botMessage, fullReply);

        messagesContainer.scrollTop =
            messagesContainer.scrollHeight;

    } catch (error) {

        console.error("Chatbot error:", error);

        botMessage.classList.remove("typing-indicator");

        botMessage.textContent =
            "Sorry, I couldn't connect to the AI assistant. " +
            "Please check that the backend and Ollama are running.";

    } finally {

        isWaiting = false;

        sendButton.disabled = false;
        chatInput.disabled = false;

        chatInput.focus();

        messagesContainer.scrollTop =
            messagesContainer.scrollHeight;
    }
}


/* =====================================================
   REGENERATE RESPONSE
===================================================== */

function regenerateResponse() {

    if (isWaiting || !lastUserMessage) return;

    /* Remove previous assistant response from history */

    if (
        conversationHistory.length > 0 &&
        conversationHistory[
            conversationHistory.length - 1
        ].role === "assistant"
    ) {
        conversationHistory.pop();
    }

    /* Remove previous bot message */

    const botMessages =
        messagesContainer.querySelectorAll(".bot-message");

    if (botMessages.length > 0) {

        botMessages[botMessages.length - 1].remove();
    }

    sendMessage(lastUserMessage, true);
}


/* =====================================================
   FORM SUBMISSION
===================================================== */

chatForm.addEventListener("submit", event => {

    event.preventDefault();

    const message = chatInput.value.trim();

    if (!message || isWaiting) return;

    chatInput.value = "";
    chatInput.style.height = "auto";

    sendMessage(message);
});


/* =====================================================
   SUGGESTED QUESTIONS
===================================================== */

messagesContainer.addEventListener("click", event => {

    const suggestion = event.target.closest(
        ".suggestion-btn"
    );

    if (suggestion) {

        sendMessage(suggestion.textContent);
    }
});


/* =====================================================
   ENTER TO SEND
===================================================== */

chatInput.addEventListener("keydown", event => {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {

        event.preventDefault();

        chatForm.requestSubmit();
    }
});


/* =====================================================
   AUTO-RESIZE INPUT
===================================================== */

chatInput.addEventListener("input", () => {

    chatInput.style.height = "auto";

    chatInput.style.height =
        Math.min(chatInput.scrollHeight, 120) + "px";
});
