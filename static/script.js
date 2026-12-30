
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const clearChat = document.getElementById("clearChat");
const sendBtn = document.getElementById("sendBtn");

const welcomeHTML = `
    <div class="welcome-message">
        <div class="welcome-icon">✦</div>
        <h2>Welcome to Prem AI!</h2>
        <p>Your personal AI assistant. Ask me anything.</p>
    </div>

    <div class="message bot-message">
        Hello! Welcome to Prem AI Assistant.
        How can I help you today?
    </div>
`;

function addMessage(message, type) {

    const messageDiv = document.createElement("div");

    messageDiv.classList.add("message", type);
    messageDiv.textContent = message;

    chatBox.appendChild(messageDiv);

    chatBox.scrollTop = chatBox.scrollHeight;

    return messageDiv;
}


// Send Message
chatForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const message = userInput.value.trim();

    if (message === "") return;

    addMessage(message, "user-message");

    userInput.value = "";

    userInput.focus();

    sendBtn.disabled = true;

    const loading = addMessage("Thinking...", "bot-message");
    loading.classList.add("typing");

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })

        });

        const data = await response.json();

        loading.remove();

        if (!response.ok) {
            throw new Error(data.reply || "Something went wrong.");
        }

        addMessage(
            data.reply || "No response received.",
            "bot-message"
        );

    }

    catch (error) {

        loading.remove();

        addMessage(
            error.message || "Unable to connect. Please try again.",
            "bot-message"
        );

        console.error("Chat Error:", error);

    }

    finally {

        sendBtn.disabled = false;

        userInput.focus();

    }

});


// Clear Chat
clearChat.addEventListener("click", function() {

    chatBox.innerHTML = welcomeHTML;

    userInput.value = "";

    userInput.focus();

});
