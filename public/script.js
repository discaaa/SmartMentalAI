const chatBox = document.getElementById("chatBox");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const uploadBtn = document.getElementById("uploadBtn");
const imageInput = document.getElementById("imageInput");
const styleSelect = document.getElementById("styleSelect");

sendBtn.addEventListener("click", sendMessage);

messageInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    chatBox.innerHTML += `
        <div class="user">
            👤 ${message}
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
    messageInput.value = "";
    chatBox.innerHTML += `
        <div class="bot typing" id="typing">
            SmartMental is typing...
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                style: styleSelect.value
            })
        });
        const data = await response.json();
        document.getElementById("typing").remove();
        chatBox.innerHTML += `
            <div class="bot">
                🤖 ${formatMessage(data.reply)}
            </div>
        `;
        chatBox.scrollTop = chatBox.scrollHeight;
    } catch (err) {
        document.getElementById("typing").remove();
        chatBox.innerHTML += `
            <div class="bot">
                Something went wrong.
            </div>
        `;
    }
}

uploadBtn.addEventListener("click", async () => {
    const file = imageInput.files[0];
    if (!file) {
        alert("Please choose an image.");
        return;
    }

    const formData = new FormData();
    formData.append("image", file);
    chatBox.innerHTML += `
        <div class="user">
            Sending image...
        </div>
    `;

    const response = await fetch("/upload", {
        method:"POST",
        body:formData
    });

    const data = await response.json();
    chatBox.innerHTML += `
        <div class="bot">
            🤖 ${formatMessage(data.reply)}
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
});

function formatMessage(text) {
    return text
        .replace(/\n/g, "<br>")
        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>");
}