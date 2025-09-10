// Проверка: запущено ли в Telegram Web App
if (!window.Telegram || !window.Telegram.WebApp) {
    alert("Это приложение работает только внутри Telegram!");
    throw new Error("Not in Telegram WebApp");
}

const tg = window.Telegram.WebApp;
tg.expand(); // расширяем окно на весь экран

let user = tg.initDataUnsafe?.user;
let secretNumber = Math.floor(Math.random() * 10) + 1;
let attemptsLeft = 3;

const authScreen = document.getElementById('auth-screen');
const gameScreen = document.getElementById('game-screen');
const startBtn = document.getElementById('start-btn');
const guessInput = document.getElementById('guess-input');
const submitBtn = document.getElementById('submit-btn');
const attemptsDisplay = document.getElementById('attempts');
const messageDisplay = document.getElementById('message');

// Приветствуем пользователя
if (user) {
    authScreen.querySelector('h2').textContent = `Привет, ${user.first_name}!`;
}

// Начало игры
startBtn.addEventListener('click', () => {
    authScreen.style.display = 'none';
    gameScreen.style.display = 'block';
    tg.MainButton.setText("Отправить").show();
});

// Обработка попытки
submitBtn.addEventListener('click', checkGuess);
guessInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') checkGuess();
});

function checkGuess() {
    const guess = parseInt(guessInput.value);

    if (isNaN(guess) || guess < 1 || guess > 10) {
        messageDisplay.textContent = "Введите число от 1 до 10!";
        return;
    }

    attemptsLeft--;

    if (guess === secretNumber) {
        messageDisplay.textContent = `🎉 Поздравляем, ${user.first_name}! Вы угадали!`;
        endGame(true);
    } else if (attemptsLeft === 0) {
        messageDisplay.textContent = `😞 Попытки закончились. Загаданное число: ${secretNumber}`;
        endGame(false);
    } else {
        messageDisplay.textContent = guess < secretNumber ? "Больше!" : "Меньше!";
        attemptsDisplay.textContent = attemptsLeft;
    }

    guessInput.value = '';
}

function endGame(isWin) {
    submitBtn.disabled = true;
    guessInput.disabled = true;
    tg.MainButton.hide();

    // Можно отправить результат в бота или сохранить
    tg.sendData(JSON.stringify({
        result: isWin ? 'win' : 'lose',
        attempts_used: 3 - attemptsLeft,
        user_id: user.id
    }));

    // Через 3 секунды закрыть приложение
    setTimeout(() => {
        tg.close();
    }, 3000);
}