const inputFields = document.querySelectorAll(".input-box");
const rows = document.querySelectorAll(".word-guess-row");

let activeRow = 0;
let activeField = 0;
let activeFieldUpperBound = 4;
let activeFieldLowerBound = 0;

let guessedWord = "";
let answer;

let isLoading = false;

function decActiveField() {
  if (activeField === activeFieldLowerBound) {
    activeField = activeFieldLowerBound;
  } else {
    activeField--;
  }
}

function incActiveField() {
  if (activeField === activeFieldUpperBound) {
    activeField = activeFieldUpperBound;
  } else {
    activeField++;
  }
}

function validateKey(key) {
  if (key.length === 1 || key === "Backspace") {
    return true;
  }
  return false;
}

function textInInputfield(key) {
  if (!validateKey(key)) {
    //do nothing
    return;
  }
  if (key === "Backspace") {
    handleBackspace();
  } else {
    inputFields[activeField].textContent = key;
    incActiveField();
  }
}

function handleBackspace() {
  if (inputFields[activeField].textContent !== "") {
    inputFields[activeField].textContent = "";
    decActiveField();
  } else {
    decActiveField();
    inputFields[activeField].textContent = "";
  }
}

function collectLetters() {
  let collectedLetters = "";
  for (let i = activeFieldLowerBound; i <= activeFieldUpperBound; i++) {
    collectedLetters += inputFields[i].textContent;
  }
  return collectedLetters;
}

function checkWord() {
  console.log("valid word");
}

function invalidWord() {
  const currentBoxes = Array.from(inputFields).slice(
    activeFieldLowerBound,
    activeFieldUpperBound + 1,
  );
  currentBoxes.forEach((currentBox) => {
    currentBox.classList.add("wrong-guess");
    currentBox.addEventListener(
      "animationend",
      () => {
        currentBox.classList.remove("wrong-guess");
        currentBox.textContent = "";
      },
      { once: true },
    );
    activeField = activeFieldLowerBound;
  });
}

async function submitGuess() {
  guessedWord = collectLetters();
  const guessedWordObject = { word: guessedWord };
  rows[activeRow].classList.add("loading");
  const isValidWord = await checkValidWord(guessedWordObject);
  rows[activeRow].classList.remove("loading");
  isLoading = false;
  if (isValidWord) {
    checkWord();
  } else {
    invalidWord();
  }
}

document.addEventListener("keydown", function (event) {
  if (isLoading) return;
  if (event.key === "Enter") {
    isLoading = true;
    submitGuess();
    return;
  }
  textInInputfield(event.key);
});

async function getWord() {
  const response = await fetch("https://words.dev-apis.com/word-of-the-day");
  const wordObject = await response.json();
  answer = wordObject.word;
}

async function checkValidWord(wordObject) {
  const response = await fetch("https://words.dev-apis.com/validate-word", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(wordObject),
  });
  const responseObject = await response.json();
  return responseObject.validWord;
}

async function init() {
  await getWord();
}

init();
