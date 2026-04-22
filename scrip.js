const chatInput = document.querySelector(".chat-input textarea");
const sendChatBtn = document.querySelector("#send-btn");
const chatbox = document.querySelector(".chatbox");
const chatbotToggler = document.querySelector(".chatbot-toggler");
const chatbotCloseBtn = document.querySelector(".close-btn");

let userMessage = "";

// Aquí debes colocar tu API Key si deseas conectar el chatbot con OpenAI.
// Ejemplo: const API_KEY = "TU_API_KEY";
const API_KEY = "";

const inputInitHeight = chatInput.scrollHeight;

/**
 * Crea un elemento <li> para el chat.
 * className puede ser "outgoing" o "incoming".
 */
const createChatLi = (message, className) => {
    const chatLi = document.createElement("li");
    chatLi.classList.add("chat", className);

    const chatContent =
        className === "incoming"
            ? `<span aria-hidden="true"></span><p></p>`
            : `<p></p>`;

    chatLi.innerHTML = chatContent;
    chatLi.querySelector("p").textContent = message;

    return chatLi;
};

/**
 * Hace scroll hacia el final del chat.
 */
const scrollToBottom = () => {
    chatbox.scrollTo({
        top: chatbox.scrollHeight,
        behavior: "smooth"
    });
};

/**
 * Activa o desactiva el botón de envío.
 */
const setSendButtonState = (disabled) => {
    sendChatBtn.style.pointerEvents = disabled ? "none" : "auto";
    sendChatBtn.style.opacity = disabled ? "0.65" : "1";
};

/**
 * Respuesta de respaldo cuando no hay API Key.
 * Esto sirve bien para presentación o pruebas locales.
 */
const getFallbackResponse = (message) => {
    const text = message.toLowerCase();

    if (text.includes("hola") || text.includes("buenas")) {
        return "Hola, soy Javi. Puedo ayudarte con recetas, ingredientes y formas de preparación. ¿Qué te gustaría cocinar?";
    }

    if (text.includes("arroz")) {
        return "Para preparar arroz básico necesitas arroz, agua, sal y, si gustas, un poco de aceite. Normalmente se cocina a fuego medio hasta que absorba el líquido.";
    }

    if (text.includes("pollo")) {
        return "El pollo puede prepararse de muchas formas. Si quieres, dime si lo deseas al horno, frito, en salsa o a la plancha y te doy una guía más clara.";
    }

    if (text.includes("pasta")) {
        return "Para una pasta sencilla puedes hervirla en agua con sal y luego acompañarla con salsa de tomate, mantequilla, queso o vegetales.";
    }

    if (text.includes("receta")) {
        return "Claro. Indícame el nombre del platillo o los ingredientes que tienes disponibles y te ayudo con una receta paso a paso.";
    }

    if (text.includes("gracias")) {
        return "Con gusto. Si deseas, puedes preguntarme por otra receta o por ingredientes específicos.";
    }

    return "Estoy en modo local de demostración. Agrega tu API Key en el archivo scrip.js si quieres respuestas dinámicas. Mientras tanto, puedes preguntarme por recetas básicas como arroz, pollo o pasta.";
};

/**
 * Genera la respuesta del chatbot.
 */
const generateResponse = async (incomingChatLi) => {
    const messageElement = incomingChatLi.querySelector("p");

    // Si no hay API Key, usar respuesta local de respaldo.
    if (!API_KEY.trim()) {
        setTimeout(() => {
            messageElement.textContent = getFallbackResponse(userMessage);
            setSendButtonState(false);
            scrollToBottom();
        }, 700);
        return;
    }

    const API_URL = "https://api.openai.com/v1/chat/completions";

    const requestOptions = {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: "Eres Javi, un asistente virtual amigable especializado en recetas de cocina. Responde de forma clara, útil y ordenada."
                },
                {
                    role: "user",
                    content: userMessage
                }
            ]
        })
    };

    try {
        const response = await fetch(API_URL, requestOptions);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.error?.message || "No se pudo obtener una respuesta válida.");
        }

        const content = data?.choices?.[0]?.message?.content?.trim();

        if (!content) {
            throw new Error("La respuesta llegó vacía.");
        }

        messageElement.textContent = content;
    } catch (error) {
        console.error("Error al generar respuesta:", error);
        messageElement.classList.add("error");
        messageElement.textContent = "Ocurrió un problema al generar la respuesta. Verifica tu API Key o tu conexión e inténtalo nuevamente.";
    } finally {
        setSendButtonState(false);
        scrollToBottom();
    }
};

/**
 * Maneja el envío del mensaje del usuario.
 */
const handleChat = () => {
    userMessage = chatInput.value.trim();

    if (!userMessage) return;

    chatInput.value = "";
    chatInput.style.height = `${inputInitHeight}px`;

    setSendButtonState(true);

    // Agregar mensaje del usuario
    chatbox.appendChild(createChatLi(userMessage, "outgoing"));
    scrollToBottom();

    // Mostrar mensaje temporal del asistente
    setTimeout(() => {
        const incomingChatLi = createChatLi("Pensando...", "incoming");
        chatbox.appendChild(incomingChatLi);
        scrollToBottom();
        generateResponse(incomingChatLi);
    }, 500);
};

/**
 * Ajusta altura automática del textarea.
 */
chatInput.addEventListener("input", () => {
    chatInput.style.height = `${inputInitHeight}px`;
    chatInput.style.height = `${chatInput.scrollHeight}px`;
});

/**
 * Enter para enviar en pantallas grandes.
 * Shift + Enter permite salto de línea.
 */
chatInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && window.innerWidth > 800) {
        e.preventDefault();
        handleChat();
    }
});

sendChatBtn.addEventListener("click", handleChat);

chatbotCloseBtn.addEventListener("click", () => {
    document.body.classList.remove("show-chatbot");
});

chatbotToggler.addEventListener("click", () => {
    document.body.classList.toggle("show-chatbot");
});