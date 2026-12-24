
import { pipeline } from "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1";

const chatMessages = document.getElementById("chatMessages");
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const connectionStatus = document.getElementById("connectionStatus");

const MODEL_ID = "onnx-community/SmolLM2-135M-Instruct-ONNX-GQA";

let generator = null;
let modelLoadingPromise = null;
let requestInProgress = false;

// Keep a limited conversation history
let conversationHistory = [];

const MAX_HISTORY_MESSAGES = 6;

// Add message to chat
function addMessage(message, sender) {
    const div = document.createElement("div");

    div.classList.add("message", sender);
    div.textContent = message;

    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return div;
}

// Load AI model once
async function loadModel(statusMessage) {
    if (generator) return generator;

    if (modelLoadingPromise) {
        return modelLoadingPromise;
    }

    modelLoadingPromise = (async () => {
        statusMessage.textContent = "Loading AI model...";

        console.log("Loading model:", MODEL_ID);

        const model = await pipeline(
            "text-generation",
            MODEL_ID,
            {
                dtype: "q4",

                progress_callback: (progress) => {
                    console.log("Model progress:", progress);

                    if (progress.status === "progress") {
                        const percent = Math.round(progress.progress || 0);

                        statusMessage.textContent =
                            `Downloading AI model... ${percent}%`;
                    }

                    if (progress.status === "done") {
                        statusMessage.textContent =
                            "Preparing AI model...";
                    }
                }
            }
        );

        generator = model;

        console.log("AI MODEL READY!");

        statusMessage.textContent = "AI model ready!";

        return generator;
    })();

    try {
        return await modelLoadingPromise;
    } catch (error) {
        generator = null;
        throw error;
    } finally {
        modelLoadingPromise = null;
    }
}

// Send user message
async function sendMessage() {
    const message = userInput.value.trim();

    if (!message || requestInProgress) return;

    const welcome = document.querySelector(".welcome-message");

    if (welcome) {
        welcome.remove();
    }

    addMessage(message, "user");

    userInput.value = "";
    requestInProgress = true;

    if (sendButton) sendButton.disabled = true;
    if (userInput) userInput.disabled = true;

    if (connectionStatus) {
        connectionStatus.textContent = "● Working";
    }

    const responseBox = addMessage("Preparing your answer...", "bot");

    try {
        // Load model
        const ai = await loadModel(responseBox);

        responseBox.textContent = "Thinking...";

        // Prepare conversation
        const messages = [
            {
                role: "system",
                content:
                    "You are a helpful general-purpose AI assistant. " +
                    "Give accurate, clear and useful answers. " +
                    "Keep answers concise unless more detail is requested."
            },
            ...conversationHistory,
            {
                role: "user",
                content: message
            }
        ];

        console.log("Generating answer...");

        // Generate shorter answers for faster response
        const result = await ai(messages, {
            max_new_tokens: 60,
            do_sample: false
        });

        console.log("AI RESULT:", result);

        const output = result?.[0]?.generated_text;

        let answer = "";

        if (typeof output === "string") {
            answer = output;
        } else if (Array.isArray(output)) {
            const lastMessage = output[output.length - 1];

            answer = lastMessage?.content || "";
        }

        if (!answer.trim()) {
            responseBox.textContent =
                "I couldn't generate an answer. Please try again.";
        } else {
            responseBox.textContent = answer.trim();

            // Save conversation for next question
            conversationHistory.push(
                { role: "user", content: message },
                { role: "assistant", content: answer.trim() }
            );

            // Keep only recent messages
            if (conversationHistory.length > MAX_HISTORY_MESSAGES) {
                conversationHistory =
                    conversationHistory.slice(-MAX_HISTORY_MESSAGES);
            }
        }

    } catch (error) {
        console.error("AI ERROR:", error);

        responseBox.textContent =
            "AI Error: " + (error.message || String(error));

    } finally {
        // Unlock input after every answer
        requestInProgress = false;

        if (sendButton) {
            sendButton.disabled = false;
        }

        if (userInput) {
            userInput.disabled = false;
            userInput.focus();
        }

        if (connectionStatus) {
            connectionStatus.textContent = "● Ready";
        }

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
}

// New chat
function clearChat() {
    if (requestInProgress) return;

    chatMessages.innerHTML = `
        <div class="welcome-message">
            <h1>How can I help you today?</h1>
            <p>Ask me anything. Let's learn something new!</p>
        </div>
    `;

    conversationHistory = [];

    userInput.value = "";
    userInput.disabled = false;
    userInput.focus();
}

// Connect HTML buttons
window.sendMessage = sendMessage;
window.clearChat = clearChat;

// Enter key support
userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});

console.log("General AI Assistant initialized!");
