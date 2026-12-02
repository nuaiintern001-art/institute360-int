
// =====================================
// INSTITUTE 360 - CHATBOT FUNCTIONALITY
// =====================================

// Backend API URL
const API_BASE_URL = "http://127.0.0.1:8000";


// =====================================
// GET HTML ELEMENTS
// =====================================

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");
const closeSidebar = document.getElementById("closeSidebar");
const overlay = document.getElementById("overlay");

const newChatBtn = document.getElementById("newChat");
const sendBtn = document.getElementById("sendBtn");
const userInput = document.getElementById("userInput");

const messages = document.getElementById("messages");
const welcome = document.getElementById("welcome");

const chatHistory = document.getElementById("chatHistory");
const searchChats = document.getElementById("searchChats");

const themeBtn = document.getElementById("themeBtn");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

const attachBtn = document.getElementById("attachBtn");
const fileInput = document.getElementById("fileInput");
const attachmentInfo = document.getElementById("attachmentInfo");

const voiceBtn = document.getElementById("voiceBtn");


// =====================================
// CHAT DATA
// =====================================

let chats = [];

try {
    chats = JSON.parse(localStorage.getItem("novaChats")) || [];

    if (!Array.isArray(chats)) {
        chats = [];
    }
} catch (error) {
    chats = [];
}

let activeChatId = null;
let selectedFile = null;
let typingElement = null;


// =====================================
// SAVE CHATS
// =====================================

function saveChats() {
    try {
        localStorage.setItem("novaChats", JSON.stringify(chats));
    } catch (error) {
        console.error("Unable to save chats:", error);
    }
}


// =====================================
// GET CURRENT CHAT
// =====================================

function getActiveChat() {
    return chats.find(chat => chat.id === activeChatId);
}


// =====================================
// CREATE NEW CHAT
// =====================================

function createNewChat() {

    activeChatId = null;

    messages.innerHTML = "";
    welcome.style.display = "block";

    userInput.value = "";
    userInput.style.height = "auto";

    selectedFile = null;
    fileInput.value = "";
    attachmentInfo.textContent = "";

    renderHistory();

    closeMobileSidebar();

    userInput.focus();
}


// =====================================
// SIDEBAR CONTROLS
// =====================================

function openSidebar() {

    if (window.innerWidth <= 700) {

        sidebar.classList.remove("collapsed");
        overlay.classList.add("show");

    } else {

        sidebar.classList.toggle("collapsed");

    }
}


function closeMobileSidebar() {

    if (window.innerWidth <= 700) {

        sidebar.classList.add("collapsed");
        overlay.classList.remove("show");

    }
}


menuBtn.addEventListener("click", openSidebar);


closeSidebar.addEventListener("click", () => {

    if (window.innerWidth <= 700) {

        closeMobileSidebar();

    } else {

        sidebar.classList.add("collapsed");

    }

});


overlay.addEventListener("click", closeMobileSidebar);

newChatBtn.addEventListener("click", createNewChat);


// =====================================
// CHAT HISTORY
// =====================================

function renderHistory() {

    chatHistory.innerHTML = "";

    const search = searchChats.value.toLowerCase();

    if (chats.length === 0) {

        chatHistory.innerHTML =
            '<p class="empty-history">Your conversations will appear here.</p>';

        return;
    }

    chats.forEach(chat => {

        chat.title = chat.title || "New Chat";
        chat.messages = Array.isArray(chat.messages) ? chat.messages : [];

        if (!chat.title.toLowerCase().includes(search)) {
            return;
        }

        const item = document.createElement("div");
        item.className = "history-item";

        if (chat.id === activeChatId) {
            item.classList.add("active");
        }

        // CHAT TITLE

        const title = document.createElement("span");
        title.className = "history-title";
        title.textContent = chat.title;

        // OPTIONS BUTTON

        const options = document.createElement("div");
        options.className = "chat-options";

        const optionsBtn = document.createElement("button");
        optionsBtn.className = "options-btn";
        optionsBtn.textContent = "•••";
        optionsBtn.title = "Chat options";

        options.appendChild(optionsBtn);

        // OPEN CHAT

        item.addEventListener("click", () => {

            activeChatId = chat.id;

            renderChat();
            renderHistory();

            closeMobileSidebar();

        });

        // OPTIONS MENU

        optionsBtn.addEventListener("click", event => {

            event.stopPropagation();

            document.querySelectorAll(".options-menu")
                .forEach(menu => menu.remove());

            const menu = document.createElement("div");
            menu.className = "options-menu";

            const rect = optionsBtn.getBoundingClientRect();

            const menuTop = Math.min(
                rect.bottom + 5,
                window.innerHeight - 95
            );

            menu.style.top = Math.max(5, menuTop) + "px";
            menu.style.left = Math.max(5, rect.right - 135) + "px";

            // RENAME CHAT

            const renameBtn = document.createElement("button");
            renameBtn.textContent = "✎ Rename";

            renameBtn.addEventListener("click", () => {

                const newTitle = prompt(
                    "Enter a new chat name:",
                    chat.title
                );

                if (newTitle && newTitle.trim()) {

                    chat.title = newTitle.trim();

                    saveChats();
                    renderHistory();

                }

                menu.remove();

            });

            // DELETE CHAT

            const deleteBtn = document.createElement("button");
            deleteBtn.textContent = "⌫ Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", () => {

                if (confirm("Delete this conversation?")) {

                    chats = chats.filter(
                        c => c.id !== chat.id
                    );

                    if (activeChatId === chat.id) {

                        activeChatId = null;

                        messages.innerHTML = "";
                        welcome.style.display = "block";

                    }

                    saveChats();
                    renderHistory();

                }

                menu.remove();

            });

            menu.appendChild(renameBtn);
            menu.appendChild(deleteBtn);

            document.body.appendChild(menu);

            setTimeout(() => {

                document.addEventListener("click", function closeMenu() {

                    menu.remove();

                    document.removeEventListener("click", closeMenu);

                }, { once: true });

            }, 0);

        });

        item.appendChild(title);
        item.appendChild(options);

        chatHistory.appendChild(item);

    });

}


// SEARCH CHAT HISTORY

searchChats.addEventListener("input", renderHistory);


// =====================================
// DISPLAY CHAT
// =====================================

function renderChat() {

    messages.innerHTML = "";

    const chat = getActiveChat();

    if (!chat || !chat.messages || chat.messages.length === 0) {

        welcome.style.display = "block";
        return;

    }

    welcome.style.display = "none";

    chat.messages.forEach(message => {

        addMessageToScreen(message.text, message.sender);

    });

    scrollToBottom();

}


// =====================================
// INLINE MARKDOWN FORMATTING
// =====================================

function addInlineFormatting(element, value) {

    const pattern = /(\*\*[\s\S]+?\*\*|`[^`]+`|\*[^*\n]+\*)/g;

    const parts = String(value).split(pattern);

    parts.forEach(part => {

        if (part.startsWith("**") && part.endsWith("**")) {

            const bold = document.createElement("strong");
            bold.textContent = part.slice(2, -2);
            element.appendChild(bold);

        } else if (part.startsWith("`") && part.endsWith("`")) {

            const code = document.createElement("code");
            code.textContent = part.slice(1, -1);
            element.appendChild(code);

        } else if (part.startsWith("*") && part.endsWith("*")) {

            const italic = document.createElement("em");
            italic.textContent = part.slice(1, -1);
            element.appendChild(italic);

        } else {

            element.appendChild(document.createTextNode(part));

        }

    });

}


// =====================================
// MARKDOWN MESSAGE FORMATTING
// =====================================

function formatMessage(content, text) {

    const lines = String(text).split("\n");

    let currentList = null;
    let codeMode = false;
    let codeContent = [];

    function closeList() {
        currentList = null;
    }

    function addCodeBlock() {

        const pre = document.createElement("pre");
        const code = document.createElement("code");

        code.textContent = codeContent.join("\n");

        pre.appendChild(code);
        content.appendChild(pre);

    }

    lines.forEach(line => {

        const trimmed = line.trim();

        // CODE BLOCKS

        if (trimmed.startsWith("```")) {

            if (!codeMode) {

                closeList();

                codeMode = true;
                codeContent = [];

            } else {

                addCodeBlock();
                codeMode = false;

            }

            return;

        }

        if (codeMode) {

            codeContent.push(line);
            return;

        }

        // EMPTY LINES

        if (!trimmed) {

            closeList();
            return;

        }

        // HEADINGS

        const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);

        if (headingMatch) {

            closeList();

            const heading = document.createElement(
                "h" + headingMatch[1].length
            );

            addInlineFormatting(heading, headingMatch[2]);

            content.appendChild(heading);
            return;

        }

        // NUMBERED LIST

        const numberMatch = trimmed.match(/^\d+\.\s+(.+)$/);

        if (numberMatch) {

            if (!currentList || currentList.tagName !== "OL") {

                closeList();

                currentList = document.createElement("ol");
                content.appendChild(currentList);

            }

            const item = document.createElement("li");

            addInlineFormatting(item, numberMatch[1]);

            currentList.appendChild(item);
            return;

        }

        // BULLET LIST

        const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);

        if (bulletMatch) {

            if (!currentList || currentList.tagName !== "UL") {

                closeList();

                currentList = document.createElement("ul");
                content.appendChild(currentList);

            }

            const item = document.createElement("li");

            addInlineFormatting(item, bulletMatch[1]);

            currentList.appendChild(item);
            return;

        }

        // HORIZONTAL LINE

        if (/^[-*_]{3,}$/.test(trimmed)) {

            closeList();

            content.appendChild(document.createElement("hr"));
            return;

        }

        // NORMAL PARAGRAPH

        closeList();

        const paragraph = document.createElement("p");

        addInlineFormatting(paragraph, trimmed);

        content.appendChild(paragraph);

    });

    // HANDLE UNFINISHED CODE BLOCK

    if (codeMode) {
        addCodeBlock();
    }

}


// =====================================
// ADD MESSAGE TO SCREEN
// =====================================

function addMessageToScreen(text, sender) {

    const message = document.createElement("div");
    message.className = "message " + sender;

    // MESSAGE LABEL

    const label = document.createElement("div");
    label.className = "message-label";

    label.textContent =
        sender === "user" ? "You" : "✦ Institute 360";

    // MESSAGE CONTENT

    const content = document.createElement("div");
    content.className = "message-content";

    formatMessage(content, text);

    message.appendChild(label);
    message.appendChild(content);

    // COPY BUTTON FOR AI ANSWERS

    if (sender === "bot") {

        const actions = document.createElement("div");
        actions.className = "message-actions";

        const copyBtn = document.createElement("button");

        copyBtn.textContent = "▢ Copy";
        copyBtn.title = "Copy response";

        copyBtn.addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText(String(text));

                copyBtn.textContent = "✓ Copied";

                setTimeout(() => {
                    copyBtn.textContent = "▢ Copy";
                }, 1500);

            } catch (error) {

                alert("Unable to copy. Please select the text manually.");

            }

        });

        actions.appendChild(copyBtn);
        message.appendChild(actions);

    }

    messages.appendChild(message);

}


// =====================================
// TYPING ANIMATION
// =====================================

function showTyping() {

    removeTyping();

    typingElement = document.createElement("div");
    typingElement.className = "typing";

    for (let i = 0; i < 3; i++) {

        const dot = document.createElement("span");
        typingElement.appendChild(dot);

    }

    messages.appendChild(typingElement);

    scrollToBottom();

}


function removeTyping() {

    if (typingElement) {

        typingElement.remove();
        typingElement = null;

    }

}


// =====================================
// SEND MESSAGE - FASTAPI CONNECTION
// =====================================


async function sendMessage() {

    const text = userInput.value.trim();

    if (!text && !selectedFile) return;

    // FILE UPLOAD IS NOT SUPPORTED YET

    if (selectedFile) {

        alert(
            "File uploads are not supported yet. Your file will not be uploaded."
        );

        selectedFile = null;
        fileInput.value = "";
        attachmentInfo.textContent = "";

        if (!text) return;
    }

    let chat = getActiveChat();

    // CREATE NEW CHAT

    if (!chat) {

        chat = {
            id: Date.now(),
            title: "New Chat",
            conversationId: null,
            messages: []
        };

        chats.unshift(chat);
        activeChatId = chat.id;
    }

    // SAVE USER MESSAGE

    chat.messages.push({
        text: text,
        sender: "user"
    });

    if (chat.title === "New Chat") {
        chat.title = text.substring(0, 35);
    }

    userInput.value = "";
    userInput.style.height = "auto";

    selectedFile = null;
    fileInput.value = "";
    attachmentInfo.textContent = "";

    welcome.style.display = "none";

    saveChats();
    renderChat();
    renderHistory();

    const chatId = chat.id;

    showTyping();

    try {

        // PREPARE CONVERSATION HISTORY

        const conversationHistory = chat.messages
            .slice(0, -1)
            .slice(-6)
            .map(message => ({
                role: message.sender === "user"
                    ? "user"
                    : "assistant",
                content: message.text
            }));

        // SEND REQUEST TO FASTAPI

        const response = await fetch(
            `${API_BASE_URL}/api/chat`,
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    conversation_id: chat.conversationId || null,
                    message: text,
                    conversation_history: conversationHistory
                })
            }
        );

        if (!response.ok) {
            throw new Error(
                "API request failed: " + response.status
            );
        }

        if (!response.body) {
            throw new Error("Streaming response is not supported.");
        }

        removeTyping();

        // CREATE BOT MESSAGE

        const botMessage = {
            text: "",
            sender: "bot",
            sources: []
        };

        const currentChat = chats.find(c => c.id === chatId);

        if (!currentChat) return;

        currentChat.messages.push(botMessage);

        // CREATE MESSAGE ELEMENT

        const messageElement = document.createElement("div");
        messageElement.className = "message bot";

        const label = document.createElement("div");
        label.className = "message-label";
        label.textContent = "✦ Institute 360";

        const content = document.createElement("div");
        content.className = "message-content";

        const actions = document.createElement("div");
        actions.className = "message-actions";

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "▢ Copy";
        copyBtn.title = "Copy response";

        copyBtn.addEventListener("click", async () => {

            try {

                await navigator.clipboard.writeText(
                    botMessage.text
                );

                copyBtn.textContent = "✓ Copied";

                setTimeout(() => {
                    copyBtn.textContent = "▢ Copy";
                }, 1500);

            } catch (error) {

                alert(
                    "Unable to copy. Please select the text manually."
                );
            }
        });

        actions.appendChild(copyBtn);

        messageElement.appendChild(label);
        messageElement.appendChild(content);
        messageElement.appendChild(actions);

        if (activeChatId === chatId) {
            messages.appendChild(messageElement);
        }

        // READ STREAMING RESPONSE

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";

        async function processLine(line) {

            if (!line.trim()) return;

            const data = JSON.parse(line);

            // CONVERSATION ID

            if (data.type === "start") {

                currentChat.conversationId =
                    data.conversation_id;
            }

            // RECEIVE AI TOKENS

            else if (data.type === "token") {

                botMessage.text += data.content;

                if (
                    activeChatId === chatId &&
                    messageElement.isConnected
                ) {

                    content.innerHTML = "";

                    formatMessage(
                        content,
                        botMessage.text
                    );

                    scrollToBottom();
                }
            }

            // RECEIVE SOURCES

            else if (data.type === "sources") {

                botMessage.sources = data.sources || [];
            }

            // HANDLE STREAM ERROR

            else if (data.type === "error") {

                throw new Error(data.content);
            }
        }

        while (true) {

            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(
                value,
                { stream: true }
            );

            const lines = buffer.split("\n");

            buffer = lines.pop();

            for (const line of lines) {
                await processLine(line);
            }
        }

        // PROCESS REMAINING DATA

        buffer += decoder.decode();

        if (buffer.trim()) {
            await processLine(buffer);
        }

        // HANDLE EMPTY RESPONSE

        if (!botMessage.text.trim()) {

            botMessage.text =
                "The assistant returned an empty response.";
        }

        // SAVE COMPLETED RESPONSE

        saveChats();

        if (activeChatId === chatId) {
            renderChat();
        }

        renderHistory();

    } catch (error) {

        removeTyping();

        console.error("Chat Streaming Error:", error);

        const currentChat = chats.find(c => c.id === chatId);

        if (!currentChat) return;

        const errorMessage = {
            text: error.message ||
                "Unable to connect to the Institute 360 server. Please try again.",
            sender: "bot"
        };

        currentChat.messages.push(errorMessage);

        saveChats();

        if (activeChatId === chatId) {
            renderChat();
        }
    }
}



// =====================================
// SEND BUTTON
// =====================================

sendBtn.addEventListener("click", sendMessage);


// =====================================
// ENTER TO SEND
// =====================================

userInput.addEventListener("keydown", event => {

    if (event.key === "Enter" && !event.shiftKey) {

        event.preventDefault();
        sendMessage();

    }

});


// =====================================
// AUTO EXPAND TEXTAREA
// =====================================

userInput.addEventListener("input", () => {

    userInput.style.height = "auto";

    userInput.style.height =
        Math.min(userInput.scrollHeight, 140) + "px";

});


// =====================================
// SUGGESTION BUTTONS
// =====================================

document.querySelectorAll(".suggestion").forEach(button => {

    button.addEventListener("click", () => {

        userInput.value = button.dataset.prompt;

        userInput.dispatchEvent(new Event("input"));

        sendMessage();

    });

});


// =====================================
// DARK MODE
// =====================================

function updateThemeButton() {

    const isDark = document.body.classList.contains("dark");

    themeIcon.textContent = isDark ? "☀" : "☾";

    themeText.textContent = isDark ? "Light mode" : "Dark mode";

}


function setTheme(isDark) {

    document.body.classList.toggle("dark", isDark);

    localStorage.setItem(
        "novaTheme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();

}


themeBtn.addEventListener("click", () => {

    const isDark = !document.body.classList.contains("dark");

    setTheme(isDark);

});


// RESTORE SAVED THEME

const savedTheme = localStorage.getItem("novaTheme");

if (savedTheme !== null) {

    setTheme(savedTheme === "dark");

} else {

    updateThemeButton();

}


// =====================================
// FILE ATTACHMENT
// =====================================

attachBtn.addEventListener("click", () => {

    fileInput.click();

});


fileInput.addEventListener("change", () => {

    if (fileInput.files.length > 0) {

        selectedFile = fileInput.files[0];

        attachmentInfo.textContent =
            "📎 " + selectedFile.name + " selected";

    }

});


// =====================================
// VOICE INPUT
// =====================================

let recognition = null;
let isRecording = false;

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;


if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = event => {

        const spokenText =
            event.results[0][0].transcript;

        userInput.value = (
            userInput.value + " " + spokenText
        ).trim();

        userInput.dispatchEvent(new Event("input"));

    };

    recognition.onend = () => {

        isRecording = false;

        voiceBtn.classList.remove("recording");

    };

    recognition.onerror = () => {

        isRecording = false;

        voiceBtn.classList.remove("recording");

    };

}


voiceBtn.addEventListener("click", () => {

    if (!recognition) {

        alert("Voice input is not supported in this browser.");
        return;

    }

    if (isRecording) {

        recognition.stop();
        return;

    }

    try {

        recognition.start();

        isRecording = true;

        voiceBtn.classList.add("recording");

    } catch (error) {

        alert("Please try voice input again.");

    }

});


// =====================================
// SCROLL TO BOTTOM
// =====================================

function scrollToBottom() {

    const chatArea = document.getElementById("chatArea");

    requestAnimationFrame(() => {

        chatArea.scrollTo({

            top: chatArea.scrollHeight,

            behavior: "smooth"

        });

    });

}


// =====================================
// LOAD PREVIOUS CHATS
// =====================================

renderHistory();


// RESTORE MOST RECENT CHAT

if (chats.length > 0) {

    activeChatId = chats[0].id;

    renderChat();
    renderHistory();

} else {

    welcome.style.display = "block";

}
