
let userScore = 0;
let computerScore = 0;

// Computer randomly chooses a move
function computerMove() {
    const choices = ["rock", "paper", "scissors"];

    const randomIndex = Math.floor(
        Math.random() * choices.length
    );

    return choices[randomIndex];
}

// Main game function
function playGame(userChoice) {

    const computerChoice = computerMove();

    // Display both choices
    document.getElementById("user-choice").textContent =
        userChoice;

    document.getElementById("computer-choice").textContent =
        computerChoice;

    let result = "";

    // Check winner
    if (userChoice === computerChoice) {

        result = "It's a Draw!";

    } else if (
        (userChoice === "rock" && computerChoice === "scissors") ||
        (userChoice === "paper" && computerChoice === "rock") ||
        (userChoice === "scissors" && computerChoice === "paper")
    ) {

        result = "You Win!";
        userScore++;

    } else {

        result = "Computer Wins!";
        computerScore++;

    }

    // Update scores
    document.getElementById("user-score").textContent =
        userScore;

    document.getElementById("computer-score").textContent =
        computerScore;

    // Display result
    document.getElementById("result").textContent = result;
}

// Reset game
function resetGame() {

    userScore = 0;
    computerScore = 0;

    document.getElementById("user-score").textContent = 0;
    document.getElementById("computer-score").textContent = 0;

    document.getElementById("user-choice").textContent = "-";
    document.getElementById("computer-choice").textContent = "-";

    document.getElementById("result").textContent =
        "Make your move!";
}