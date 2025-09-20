const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
const submitButton = form.querySelector('button[type="submit"]');

// Store the conversation history
const conversation = [];

form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and conversation history
  appendMessage("user", userMessage);
  conversation.push({ role: "user", message: userMessage });
  input.value = "";

  // Disable form while waiting for response
  input.disabled = true;
  submitButton.disabled = true;

  // Show a temporary "thinking" message and get a reference to it
  const thinkingMsgElement = appendMessage("bot", "Gemini is thinking...");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ conversation }),
    });

    if (!response.ok) {
      throw new Error("Failed to get response from server.");
    }

    const result = await response.json();

    if (result.success && result.data) {
      // Update the "thinking" message with the actual bot reply
      thinkingMsgElement.textContent = result.data;
      // Add bot response to conversation history
      conversation.push({ role: "model", message: result.data });
    } else {
      // Handle cases where the API returns success:false or no data
      thinkingMsgElement.textContent =
        result.message || "Sorry, no response received.";
    }
  } catch (error) {
    console.error("Error:", error);
    // Update the "thinking" message with an error
    thinkingMsgElement.textContent = "Failed to get response from server.";
  } finally {
    // Re-enable form
    input.disabled = false;
    submitButton.disabled = false;
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("message", sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
