
const screens = [
  "home",
  "journey",
  "client",
  "proposal",
  "format",
  "figma",
  "review",
  "build",
  "example",
  "offline",
  "finish"
];

const titles = [
  "ברוכה הבאה",
  "המעבר לשלישות",
  "עבודה מול בה״ד 11",
  "מסמך הצעה",
  "בחירת פורמט",
  "פיגמה",
  "הצגת התוצר",
  "פיתוח",
  "דוגמה מהשטח",
  "הכנה למסירה",
  "סיום"
];

function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  const target = document.getElementById(id);

  if (!target) return;

  target.classList.add("active");

  const index = screens.indexOf(id);

  document.getElementById("progress").textContent =
    `${index + 1} / ${screens.length}`;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
  if (id === "client") {
  resetChat();
  startChat();
}
}

// ניווט בין המסכים
document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => {
    showScreen(button.dataset.go);
  });
});

// שאלות במסמך ההצעה
const proposalQuestions = {
  need: `
    <b>מה הצורך?</b><br>
    מה הבעיה שהלומדה אמורה לפתור?<br>
    מה חסר היום בתהליך?
  `,

  audience: `
    <b>מי קהל היעד?</b><br>
    למי מיועדת הלומדה?<br>
    כמה אנשים צפויים לעבור אותה?
  `,

  goal: `
    <b>מה המטרה?</b><br>
    מה הלומדים צריכים לדעת או לעשות בסיום?
  `,

  materials: `
    <b>אילו חומרים קיימים?</b><br>
    מצגות, נהלים, מערכי שיעור, סרטונים וקבצים.
  `,

  format: `
    <b>איזה תוצר מתאים?</b><br>
    סרטון, לומדה אינטרנטית, פודקאסט או משחק?
  `,

  time: `
    <b>מה לוח הזמנים?</b><br>
    מתי התוצר צריך להיות מוכן?<br>
    האם יש תאריכי ביניים?
  `
};

const proposalButtons =
  document.querySelectorAll(".proposal-option");

proposalButtons.forEach(button => {

  button.addEventListener("click", () => {

    proposalButtons.forEach(btn =>
      btn.classList.remove("active")
    );

    button.classList.add("active");

    const question = button.dataset.question;

    document.getElementById("questionAnswer").innerHTML =
      proposalQuestions[question];

  });

});

// בחירת סוג לומדה
const formatNames = {
  video: "🎬 סרטון",
  website: "💻 לומדה אינטרנטית",
  podcast: "🎧 פודקאסט",
  game: "🎮 משחק"
};

const formatCards =
  document.querySelectorAll(".format-card");

formatCards.forEach(card => {

  card.addEventListener("click", () => {

    formatCards.forEach(item =>
      item.classList.remove("selected")
    );

    card.classList.add("selected");

    const format = card.dataset.format;

    document.getElementById("formatResult").textContent =
      `בחירה מעולה! ${formatNames[format]} נבחרו לפרויקט 💗`;

  });

});

// העתקת פרומפט לדוגמה
const copyButton = document.getElementById("copyPrompt");

copyButton.addEventListener("click", async () => {

  const prompt = `
בני לי מסך פתיחה ללומדה בעברית.
העיצוב צריך להיות RTL, ממורכז,
בצבעי כחול וורוד.
השתמשי ב-HTML, CSS ו-JavaScript.
הוסיפי כפתורים ואינטראקציות.
שמרי על קוד מסודר והסבירי איפה להכניס כל חלק.
  `.trim();

  try {
    await navigator.clipboard.writeText(prompt);

    document.getElementById("copyStatus").textContent =
      "הפרומפט הועתק! ✨";

  } catch {
    document.getElementById("copyStatus").textContent =
      "אפשר לסמן ולהעתיק את הטקסט ידנית.";
  }

});

// התחלה מחדש
document.getElementById("restart").addEventListener("click", () => {

  // איפוס בחירת פורמט
  formatCards.forEach(card =>
    card.classList.remove("selected")
  );

  document.getElementById("formatResult").textContent =
    "בחרי תוצר כדי לראות את הבחירה שלך 👆";

  // איפוס מסמך ההצעה
  proposalButtons.forEach(button =>
    button.classList.remove("active")
  );

  document.getElementById("questionAnswer").textContent =
    "לחצי על נושא כדי לראות דוגמאות לשאלות שאפשר לשאול.";

  // איפוס רשימת הבדיקות
  document.querySelectorAll(".offline-card input").forEach(input => {
    input.checked = false;
  });

  showScreen("home");

});

const chatMessages = document.getElementById("chatMessages");
const typing = document.getElementById("typing");
const chatStatus = document.getElementById("chatStatus");
const soundButton = document.getElementById("soundButton");

let soundEnabled = false;
let chatStarted = false;
let audioContext;

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;

  soundButton.textContent = soundEnabled
    ? "🔊 הצלילים פעילים"
    : "🔇 הפעלת צלילים";

  if (soundEnabled) {
    playMessageSound();
  }
});

function playMessageSound() {
  if (!soundEnabled) return;

  try {
    audioContext ||= new (
      window.AudioContext || window.webkitAudioContext
    )();

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.07, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.12
    );

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.12);

  } catch (error) {
    console.log("הצליל אינו זמין בדפדפן הזה");
  }
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function addMessage(text, type) {
  const message = document.createElement("div");

  message.className = `bubble ${type}`;
  message.textContent = text;

  chatMessages.insertBefore(message, typing);

  playMessageSound();
  await wait(1000);
}

async function startChat() {
  if (chatStarted) return;

  chatStarted = true;
  chatMessages.innerHTML = "";
  chatMessages.appendChild(typing);

  chatStatus.textContent = "הודעה חדשה התקבלה...";

  const messages = [
    ["היי! אנחנו צריכים לומדה חדשה לקורס שלנו 😊", "incoming"],
    ["בשמחה! בואו נקבע פגישה ונבין מה צריך.", "outgoing"],
    ["מעולה, יש לנו כבר כמה חומרים מוכנים!", "incoming"],
    ["מצוין! תשלחו לנו אותם ונעבור עליהם בפגישה 💗", "outgoing"],
    ["שולחים זימון ליומן!", "incoming"],
    ["מחכות לכם! נתראה בקרוב 👋", "outgoing"]
  ];

  for (const [message, type] of messages) {
    typing.classList.add("show");
    chatStatus.textContent = "מקלידים...";
    await wait(1100);

    typing.classList.remove("show");
    await addMessage(message, type);
  }

  chatStatus.textContent = "השיחה הסתיימה ✓";
}

function resetChat() {
  chatStarted = false;
  chatMessages.innerHTML = "";
  chatMessages.appendChild(typing);
  typing.classList.remove("show");
  chatStatus.textContent = "מתחברות לשיחה...";
}
