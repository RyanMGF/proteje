/**
 * Classe para gerenciar um modal acessível.
 */
class Modal {
    constructor(modalOverlayId) {
        this.overlay = document.getElementById(modalOverlayId);
        this.content = this.overlay.querySelector('.modal-content');
        this.actions = this.overlay.querySelector('.modal-actions');
        this.elementToFocusOnClose = null;

        this.overlay.addEventListener('keydown', this._handleKeyDown.bind(this));
    }

    show(contentHtml, actionsHtml) {
        this.content.innerHTML = contentHtml;
        this.actions.innerHTML = actionsHtml;

        this.elementToFocusOnClose = document.activeElement;
        this.overlay.classList.add('visible');

        const firstFocusableElement = this.overlay.querySelector('button');
        if (firstFocusableElement) {
            firstFocusableElement.focus();
        }
    }

    hide() {
        this.overlay.classList.remove('visible');
        if (this.elementToFocusOnClose) {
            this.elementToFocusOnClose.focus();
        }
    }

    _handleKeyDown(event) {
        if (event.key === 'Escape') {
            this.hide();
        }

        if (event.key === 'Tab') {
            const focusableElements = this.overlay.querySelectorAll('button');
            if (focusableElements.length === 0) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey) { // Shift + Tab
                if (document.activeElement === firstElement) {
                    lastElement.focus();
                    event.preventDefault();
                }
            } else { // Tab
                if (document.activeElement === lastElement) {
                    firstElement.focus();
                    event.preventDefault();
                }
            }
        }
    }
}

/**
 * Classe para gerenciar o widget de chat.
 */
class ChatWidget {
    constructor(chatWidgetId) {
        this.widget = document.getElementById(chatWidgetId);
        this.closeBtn = this.widget.querySelector('#close-chat-btn');
        this.messagesContainer = this.widget.querySelector('#chat-messages');
        this.form = this.widget.querySelector('#chat-form');
        this.input = this.widget.querySelector('#chat-input');
        this.clearBtn = this.widget.querySelector('#clear-chat-btn');
        this.storageKey = 'chatHistory';
        this.messages = [];

        this.closeBtn.addEventListener('click', () => this.hide());
        this.clearBtn.addEventListener('click', () => this._clearHistory());
        this.form.addEventListener('submit', this._handleFormSubmit.bind(this));
        this._loadHistory();
    }

    show() {
        this.widget.classList.add('visible');
        if (this.messages.length === 0) {
            this._addBotMessage("Olá! Sou o assistente virtual do Protege+. Como posso ajudar?");
        }
    }

    hide() {
        this.widget.classList.remove('visible');
    }

    _addMessage(text, sender) {
        // Adiciona à interface
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);

        if (isHtml) {
            messageElement.innerHTML = text;
        } else {
            messageElement.textContent = text;
        }

        this.messagesContainer.append(messageElement);
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight; // Auto-scroll

        // Adiciona ao estado e salva no localStorage
        if (sender !== 'typing-indicator') {
            this.messages.push({ text, sender });
            this._saveHistory();
        }
    }

    _addUserMessage(text) {
        this._addMessage(text, "user");
    }

    _addBotMessage(text) {
        this._addMessage(text, "bot");
    }

    _clearHistory() {
        this.messages = [];
        localStorage.removeItem(this.storageKey);
        this.messagesContainer.innerHTML = '';
        this._addBotMessage("Olá! Sou o assistente virtual do Protege+. Como posso ajudar?");
    }

    _saveHistory() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.messages));
    }

    _loadHistory() {
        const history = localStorage.getItem(this.storageKey);
        if (history) {
            this.messages = JSON.parse(history);
            this.messagesContainer.innerHTML = ''; // Limpa a tela antes de renderizar
            this.messages.forEach(msg => {
                // Re-renderiza as mensagens sem salvar novamente
                const messageElement = document.createElement("div");
                messageElement.classList.add("message", msg.sender);
                messageElement.textContent = msg.text;
                this.messagesContainer.appendChild(messageElement);
            });
        }
    }

    _showTypingIndicator() {
        this._addMessage('<span></span><span></span><span></span>', 'typing-indicator', true);
    }

    _hideTypingIndicator() {
        const indicator = this.messagesContainer.querySelector('.typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    _handleFormSubmit(event) {
        event.preventDefault();
        const userMessage = this.input.value.trim();
        if (userMessage) {
            this._addUserMessage(userMessage);
            this.input.value = "";
            this._getBotResponse(userMessage);
        }
    }

    _getBotResponse(userInput) {
        const lowerCaseInput = userInput.toLowerCase();
        let botReply = "Desculpe, não entendi sua pergunta. Você pode tentar reformular ou perguntar sobre 'como denunciar', 'é anônimo' ou 'direitos'.";

        if (lowerCaseInput.includes("denunciar") || lowerCaseInput.includes("denúncia")) {
            botReply = "Para fazer uma denúncia, clique no botão laranja 'Fazer Denúncia Anônima' na tela inicial. O processo é 100% seguro e sigiloso.";
        } else if (lowerCaseInput.includes("anônimo") || lowerCaseInput.includes("seguro")) {
            botReply = "Sim, todas as denúncias são completamente anônimas. Não coletamos nenhum dado pessoal seu, como IP, nome ou telefone.";
        } else if (lowerCaseInput.includes("direitos") || lowerCaseInput.includes("lei")) {
            botReply = "Crianças e adolescentes têm direitos garantidos pelo Estatuto da Criança e do Adolescente (ECA). Isso inclui o direito à vida, saúde, educação e, acima de tudo, a estarem livres de qualquer tipo de violência.";
        } else if (lowerCaseInput.includes("obrigado") || lowerCaseInput.includes("ajudou")) {
            botReply = "Fico feliz em ajudar! Se precisar de mais alguma coisa, é só perguntar.";
        } else if (lowerCaseInput.includes("oi") || lowerCaseInput.includes("olá")) {
            botReply = "Olá! Em que posso ser útil?";
        }

        // Mostra o indicador e aguarda para responder
        this._showTypingIndicator();
        setTimeout(() => {
            this._hideTypingIndicator();
            this._addBotMessage(botReply);
        }, 1200);
    }
}


// --- Inicialização da Aplicação ---
document.addEventListener("DOMContentLoaded", () => {
    const SELECTORS = {
        denuncia: 'btn-denuncia',
        acompanhar: 'btn-acompanhar',
        panico: 'btn-panico',
        chat: 'btn-chat',
        educativo: 'btn-educativo',
        mapa: 'btn-mapa',
        themeToggle: 'theme-toggle',
        panicModal: 'panic-modal-overlay',
        chatWidget: 'chat-widget',
    };

    // Instancia os componentes
    const panicModal = new Modal(SELECTORS.panicModal);
    const chatWidget = new ChatWidget(SELECTORS.chatWidget);

    // Define os eventos de clique
    document.getElementById(SELECTORS.denuncia)?.addEventListener("click", () => window.location.href = 'denuncia.html');
    document.getElementById(SELECTORS.acompanhar)?.addEventListener("click", () => window.location.href = 'acompanhar.html');
    document.getElementById(SELECTORS.chat)?.addEventListener("click", () => chatWidget.show());
    document.getElementById(SELECTORS.educativo)?.addEventListener("click", () => window.location.href = 'educativo.html');
    document.getElementById(SELECTORS.mapa)?.addEventListener("click", () => window.location.href = 'mapa.html');
    document.getElementById(SELECTORS.panico)?.addEventListener("click", () => handlePanicClick());

    // --- Lógica do Modo Escuro ---
    const applyTheme = (theme) => {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
        } else {
            document.body.classList.remove('dark-mode');
        }
        localStorage.setItem('theme', theme);
    };

    document.getElementById(SELECTORS.themeToggle)?.addEventListener('click', () => {
        const currentTheme = localStorage.getItem('theme') || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
    });

    // Aplica o tema salvo ao carregar a página
    applyTheme(localStorage.getItem('theme') || 'light');

    // Lógica específica do Modal de Pânico
    const handlePanicClick = () => {
        panicModal.show(
            `<h3 id="modal-title">Confirmar Ação de Pânico</h3>
             <p id="modal-description">Deseja mesmo acionar as autoridades (Polícia, SAMU, Disque 100)? Use apenas em emergências reais.</p>`,
            `<button id="btn-cancelar-panico" class="btn btn-secondary">Cancelar</button>
             <button id="btn-confirmar-panico" class="btn btn-primary" style="background-color: var(--cor-panico);">Confirmar</button>`
        );

        document.getElementById("btn-cancelar-panico").onclick = () => panicModal.hide();
        document.getElementById("btn-confirmar-panico").onclick = () => triggerPanicAction();
    };

    const triggerPanicAction = () => {
        panicModal.show(
            `<h3 id="modal-title">Enviando Alerta...</h3>
             <p id="modal-description">Obtendo sua localização. Por favor, aguarde e não feche esta tela.</p>`,
            '' // Sem botões na tela de carregamento
        );

        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords; // Use const
                    panicModal.show(
                        `<h3 id="modal-title">Alerta Enviado com Sucesso!</h3>
                         <div id="modal-description"><p>Sua localização (Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)}) foi enviada para as autoridades. Ajuda está a caminho.</p>
                         <p style="font-size: 0.8rem; color: #777;">(Isto é uma simulação)</p></div>`,
                        `<button id="btn-fechar-modal" class="btn btn-primary">Fechar</button>`
                    );
                    document.getElementById("btn-fechar-modal").onclick = () => panicModal.hide();
                },
                (error) => {
                    panicModal.show(
                        `<h3 id="modal-title">Erro ao Enviar Alerta</h3>
                         <div id="modal-description"><p>Não foi possível obter sua localização. Verifique as permissões do seu navegador e tente novamente. Se a emergência for real, <strong>ligue para 190</strong>.</p>
                         <p style="font-size: 0.8rem; color: #777;">Erro: ${error.message}</p></div>`,
                        `<button id="btn-fechar-modal" class="btn btn-secondary">Fechar</button>`
                    );
                    document.getElementById("btn-fechar-modal").onclick = () => panicModal.hide();
                }
            );
        } else {
            panicModal.show(
                `<h3 id="modal-title">Funcionalidade Indisponível</h3>
                 <p id="modal-description">Seu navegador não suporta geolocalização, que é essencial para esta função. <strong>Ligue para 190</strong>.</p>`,
                `<button id="btn-fechar-modal" class="btn btn-secondary">Fechar</button>`
            );
            document.getElementById("btn-fechar-modal").onclick = () => panicModal.hide();
        }
    };

    // --- Registro do Service Worker para PWA ---
    if ('serviceWorker' in navigator) {
        const notification = document.getElementById('update-notification');
        const reloadButton = document.getElementById('reload-button');
        let newWorker;

        navigator.serviceWorker.register('/service-worker.js').then(reg => {
            console.log('Service Worker registrado com sucesso:', reg);
            reg.addEventListener('updatefound', () => {
                // Uma nova versão do Service Worker foi encontrada
                newWorker = reg.installing;
                newWorker.addEventListener('statechange', () => {
                    // O novo Service Worker foi instalado e está aguardando para ativar
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        notification.classList.add('show');
                    }
                });
            });
        }).catch(error => {
            console.log('Falha ao registrar Service Worker:', error);
        });

        reloadButton.addEventListener('click', () => {
            // Envia uma mensagem para o novo Service Worker para ele assumir o controle
            newWorker.postMessage({ type: 'SKIP_WAITING' });
        });

        // Recarrega a página assim que o novo Service Worker assumir o controle
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            window.location.reload();
        });
    }
});