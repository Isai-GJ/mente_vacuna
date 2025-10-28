document.addEventListener('DOMContentLoaded', () => {
    const mainMenu = document.getElementById('main-menu');
    const gameScreen = document.getElementById('game-screen');
    const startButton = document.getElementById('start-button');
    const endGameButton = document.getElementById('end-game-button');
    const card = document.getElementById('card');
    const question1El = document.getElementById('question-1');
    const question2El = document.getElementById('question-2');
    const roundCounterEl = document.getElementById('round-counter');
    const startSound = document.getElementById('start-sound');
    const endSound = document.getElementById('end-sound');
    const flipSound = document.getElementById('flip-sound');

    let questions = [];
    let usedQuestions = new Set();
    let currentRound = 1;
    let isProcessingClick = false; // Previene clicks durante la animación

    // Cargar preguntas desde el archivo
    async function loadQuestions() {
        try {
            const response = await fetch('questions.txt');
            const text = await response.text();
            questions = text.split('\n').filter(q => q.trim() !== '');
        } catch (error) {
            console.error('Error al cargar las preguntas:', error);
            question1El.textContent = 'Error al cargar preguntas.';
            question2El.textContent = 'Intenta recargar la página.';
        }
    }

    function getRandomQuestion() {
        // Si ya se usaron todas las preguntas, reiniciar la lista
        if (usedQuestions.size >= questions.length) {
            usedQuestions.clear();
        }

        let randomIndex;
        let question;
        do {
            randomIndex = Math.floor(Math.random() * questions.length);
            question = questions[randomIndex];
        } while (usedQuestions.has(randomIndex));

        usedQuestions.add(randomIndex);
        return question;
    }

    function setInitialQuestions() {
        question1El.textContent = getRandomQuestion();
        question2El.textContent = getRandomQuestion();
    }

    function startGame() {
        startSound.currentTime = 0;
        startSound.play();
        mainMenu.classList.remove('active');
        currentRound = 1;
        roundCounterEl.textContent = `Ronda: ${currentRound}`;
        gameScreen.classList.add('active');
        setInitialQuestions();
    }

    function endGame() {
        endSound.currentTime = 0;
        endSound.play();
        gameScreen.classList.remove('active');
        mainMenu.classList.add('active');
        // Opcional: resetear el estado del juego
        currentRound = 1;
        usedQuestions.clear();
        card.classList.remove('flipped');
    }

    // --- Event Listeners ---

    startButton.addEventListener('click', startGame);

    card.addEventListener('click', () => {
        if (isProcessingClick) return;

        flipSound.currentTime = 0;
        flipSound.play();

        if (card.classList.contains('flipped')) {
            // La carta está revelada -> Ocultarla y cargar nuevas preguntas
            isProcessingClick = true;
            card.classList.remove('flipped');
            // Esperar a que la animación de ocultar termine
            setTimeout(() => {
                question1El.textContent = getRandomQuestion();
                question2El.textContent = getRandomQuestion();
                currentRound++;
                roundCounterEl.textContent = `Ronda: ${currentRound}`;
                isProcessingClick = false;
            }, 800); // Duración de la animación
        } else {
            // La carta está oculta -> Revelarla
            card.classList.add('flipped');
        }
    });

    endGameButton.addEventListener('click', endGame);

    // Cargar las preguntas al iniciar
    loadQuestions();
});