const chatBox = document.getElementById("chatBox");
const messageInput = document.getElementById("message");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const uploadBtn = document.getElementById("uploadBtn");
const imageInput = document.getElementById("imageInput");
const styleSelect = document.getElementById("styleSelect");

sendBtn.addEventListener("click", sendMessage);
clearBtn.addEventListener("click", clearChat);

messageInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        sendMessage();
    }
});

function getTime(){
    const now = new Date();
    return now.toLocaleTimeString([],{
        hour:"2-digit",
        minute:"2-digit"
    });
}

document.getElementById("welcomeTime").textContent = getTime();

let selectedMood = "neutral";
const moodButtons = document.querySelectorAll(".mood-btn");

moodButtons.forEach(btn=>{
    btn.addEventListener("click",()=>{
        moodButtons.forEach(b=>b.classList.remove("active"));
        btn.classList.add("active");
        selectedMood = btn.dataset.mood;
    });
});

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;
    chatBox.innerHTML += `
        <div class="user">
            <div class="message">
                ${message}
            </div>

            <div class="time">
                <small>${getTime()}</small>
            </div>
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
    messageInput.value = "";
    chatBox.innerHTML += `
        <div class="bot typing" id="typing">
            <div class="dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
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
                style: styleSelect.value,
                mood: selectedMood
            })
        });
        const data = await response.json();
        document.getElementById("typing").remove();
        chatBox.innerHTML += `
            <div class="bot">
                <div class="message">
                    ${formatMessage(data.reply)}
                </div>
                
                <div class="time">
                    <small>${getTime()}</small>
                </div>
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

async function clearChat(){
    const response = await fetch("/clear",{
        method:"POST"
    });

    const data = await response.json();

    chatBox.innerHTML = `
        <div class="bot">
            <div class="message">
                Chat cleared.<br><br>
                Hello! I am <b>SmartMental AI</b>.<br>
                How are you feeling today?
            </div>
        </div>
    `;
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
            <div class="message">
                Sending image...
            </div>

            <div class="time">
                ${getTime()}
            </div>
        </div>
    `;

    const response = await fetch("/upload", {
        method:"POST",
        body:formData
    });

    const data = await response.json();
    chatBox.innerHTML += `
        <div class="bot">
            <div class="message">
                ${formatMessage(data.reply)}
            </div>

            <div class="time">
                ${getTime()}
            </div>
        </div>
    `;
    chatBox.scrollTop = chatBox.scrollHeight;
});

function formatMessage(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g,"<b>$1</b>")
        .replace(/\n/g,"<br>")
        .replace(/^- (.*)$/gm,"• $1");
}