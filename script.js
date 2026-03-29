// 🔥 === SUPABASE CONFIG ===
const SUPABASE_URL = "https://iuamvopejanijhmmeavp.supabase.co";
const SUPABASE_KEY = "sb_publishable_UmBbL001OPYnHtDjnpyGyA_ipJP_wvf";

const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 🎮 === GAME SETUP ===
const gameArea = document.getElementById("gameArea");
const winnerText = document.getElementById("winner");

let currentPlayer = "";
let targetScore = 30;

// ❤️ === PLAYER SELECTION (RUN ONCE) ===
function choosePlayer() {
  currentPlayer = prompt("Who are you? Type: Eltone or Devinnah");

  if (!currentPlayer) {
    choosePlayer();
    return;
  }

  currentPlayer = currentPlayer.toLowerCase();

  if (currentPlayer !== "eltone" && currentPlayer !== "devinnah") {
    alert("Please type only: Eltone or Devinnah");
    choosePlayer();
  }
}

choosePlayer();

// 📊 === LOAD SCORES ===
async function loadScores() {
  const { data, error } = await client.from("scores").select("*");

  if (error) {
    console.error(error);
    return;
  }

  data.forEach(player => {
    document.getElementById(player.player + "Score").textContent = player.score;
  });

  checkWinner(data);
}

// 🔄 === UPDATE SCORE ===
async function updateScore(playerName) {
  const { data, error } = await client
    .from("scores")
    .select("*")
    .eq("player", playerName)
    .single();

  if (error) {
    console.error(error);
    return;
  }

  const newScore = data.score + 1;

  await client
    .from("scores")
    .update({ score: newScore })
    .eq("player", playerName);
}

// 💖 === CREATE FALLING HEARTS ===
function createHeart() {
  const heart = document.createElement("div");
  heart.classList.add("heart");
  heart.innerText = "💖";

  heart.style.left = Math.random() * 90 + "%";
  heart.style.animationDuration = (2 + Math.random() * 3) + "s";

  heart.onclick = () => {
    updateScore(currentPlayer);

    // ✨ Add small animation effect
    heart.style.transform = "scale(1.5)";
    heart.style.opacity = "0.5";

    setTimeout(() => heart.remove(), 100);
  };

  gameArea.appendChild(heart);

  setTimeout(() => heart.remove(), 5000);
}

// 🎮 Spawn hearts continuously
setInterval(createHeart, 800);

// 📡 === REALTIME LISTENER ===
client
  .channel("scores-live")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "scores" },
    () => loadScores()
  )
  .subscribe();

// 🏆 === WINNER CHECK ===
function checkWinner(data) {
  data.forEach(p => {
    if (p.score >= targetScore) {
      if (p.player === "eltone") {
        winnerText.innerText = "💖 Eltone wins! Devinnah, I love you so much! 💕";
      } else {
        winnerText.innerText = "💕 Devinnah wins! Eltone will always love you! ❤️";
      }
    }
  });
}

// 🚀 Initial load
loadScores();
