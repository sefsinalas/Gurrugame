const cards = {
  slash: { name: "Tajo de acero", icon: "⚔", cost: 1, text: "Inflige 7 de daño.", attack: 7 },
  guard: { name: "Guardia", icon: "⬡", cost: 1, text: "Gana 6 de defensa.", shield: 6 },
  spark: { name: "Chispa rúnica", icon: "✧", cost: 1, text: "Inflige 5 de daño que ignora defensa.", attack: 5, pierce: true },
  heal: { name: "Poción roja", icon: "✚", cost: 1, text: "Recupera 5 de vida.", heal: 5 },
  focus: { name: "Concentración", icon: "◈", cost: 0, text: "Gana 1 energía y 2 de defensa.", energy: 1, shield: 2 },
  light: { name: "Luz de guardia", icon: "☼", cost: 2, text: "Inflige 9 de daño y gana 5 de defensa.", attack: 9, shield: 5 },
  ray: { name: "Rayo arcano", icon: "✦", cost: 2, text: "Inflige 12 de daño que ignora defensa.", attack: 12, pierce: true },
  fury: { name: "Golpe feroz", icon: "✹", cost: 2, text: "Inflige 15 de daño.", attack: 15 },
};

const levels = [
  {
    title: "Las puertas del musgo", kicker: "NIVEL I · EL BOSQUE HUNDIDO", sigil: "♜",
    intro: "Una guardiana encadenada custodia la entrada. Te ofrece ayuda si rompes el sello que la retiene.",
    caption: "Las piedras parecen respirar bajo tus pies.",
    enemy: { name: "Guardián de piedra", subtitle: "Centinela del umbral", hp: 18, damage: 5 },
    choices: [
      { title: "Liberar a la guardiana", detail: "Recibes Luz de guardia y recuperas 4 de vida.", effect: "free", line: "La guardiana susurra: que tu luz no se apague." },
      { title: "Robar el sello rúnico", detail: "Recibes Rayo arcano. El guardián empieza herido.", effect: "seal", line: "La runa arde en tu mano. La piedra se resquebraja." },
    ],
  },
  {
    title: "La cripta de los juramentos", kicker: "NIVEL II · BAJO LA MONTAÑA", sigil: "☾",
    intro: "Una bruja espectral conoce el nombre del rey de ceniza. Una fuente oscura promete poder a cambio de silencio.",
    caption: "Las voces antiguas se enredan en el aire.",
    enemy: { name: "Espectro del juramento", subtitle: "Eco de un pacto roto", hp: 26, damage: 7 },
    choices: [
      { title: "Escuchar a la bruja", detail: "Tu vida máxima aumenta 8 y sanas 8.", effect: "witch", line: "La bruja dice: el rey todavía recuerda quién fue." },
      { title: "Beber de la fuente", detail: "Recibes Golpe feroz y sanas 5.", effect: "fountain", line: "La fuente te devuelve fuerza, pero se lleva tu reflejo." },
    ],
  },
  {
    title: "El trono de ceniza", kicker: "NIVEL III · SALA DEL REY", sigil: "♛",
    intro: "El rey caído se levanta. Puedes invocar el nombre que aprendiste o enfrentarlo sin negociar.",
    caption: "La corona aún brilla entre las brasas.",
    enemy: { name: "Rey de ceniza", subtitle: "Jefe final · Señor del olvido", hp: 38, damage: 9 },
    choices: [
      { title: "Pronunciar su nombre", detail: "El rey pierde 8 de vida antes del combate.", effect: "name", line: "Por un instante, el rey vuelve a ser humano." },
      { title: "Alzar la espada", detail: "Empiezas cada turno con 4 de energía.", effect: "challenge", line: "El rey responde: entonces pelearemos como iguales." },
    ],
  },
];

export function takeDamage(hp, shield, incoming) {
  const blocked = Math.min(shield, incoming);
  return { hp: Math.max(0, hp - (incoming - blocked)), blocked };
}

export function strikeEnemy(hp, shield, attack, pierce = false) {
  const blocked = pierce ? 0 : Math.min(shield, attack);
  return { hp: Math.max(0, hp - attack + blocked), shield: pierce ? shield : shield - blocked };
}

if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  let state;
  let voicesOn = true;
  let animationTimer;

  function speak(line) {
    if (!voicesOn || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(line);
    utterance.lang = "es-AR";
    utterance.rate = 0.94;
    utterance.pitch = 0.9;
    const voice = speechSynthesis.getVoices().find((item) => item.lang.toLowerCase().startsWith("es"));
    if (voice) utterance.voice = voice;
    speechSynthesis.speak(utterance);
  }

  function animate(attacker, victim) {
    clearTimeout(animationTimer);
    $(attacker).classList.add("lunge");
    $(victim).classList.add("hit");
    animationTimer = setTimeout(() => {
      $(attacker).classList.remove("lunge");
      $(victim).classList.remove("hit");
    }, 390);
  }

  function drawHand() {
    const pool = [...state.deck].sort(() => Math.random() - 0.5);
    state.hand = pool.slice(0, 3);
  }

  function renderStats() {
    $("hero-health").textContent = `${state.hp} / ${state.maxHp} PV${state.shield ? ` · ${state.shield} defensa` : ""}`;
    $("hero-health-bar").style.width = `${100 * state.hp / state.maxHp}%`;
    $("hero-status").textContent = state.shield ? `${state.shield} defensa` : "Aventurero";
    $("enemy-health").textContent = `${state.enemyHp} / ${state.enemyMaxHp} PV${state.enemyShield ? ` · ${state.enemyShield} defensa` : ""}`;
    $("enemy-health-bar").style.width = `${100 * state.enemyHp / state.enemyMaxHp}%`;
    $("enemy-status").textContent = state.enemyShield ? `${state.enemyShield} defensa` : levels[state.level].enemy.subtitle;
  }

  function renderScene() {
    const level = levels[state.level];
    $("chapter-tag").textContent = `NIVEL ${state.level + 1} / ${levels.length}`;
    $("progress").replaceChildren(...levels.map((_, index) => {
      const segment = document.createElement("span");
      segment.className = index < state.level ? "done" : index === state.level ? "current" : "";
      return segment;
    }));
    $("scene-kicker").textContent = level.kicker;
    $("scene-title").textContent = level.title;
    $("scene-description").textContent = level.intro;
    $("scene-caption").textContent = level.caption;
    $("enemy-name").textContent = level.enemy.name;
    $("enemy-sigil").textContent = level.sigil;
    $("enemy").classList.remove("defeat");
    renderStats();
  }

  function show(stage) {
    state.stage = stage;
    $("choice-panel").classList.toggle("hidden", stage !== "choice");
    $("battle-panel").classList.toggle("hidden", stage !== "battle");
    $("outcome-panel").classList.toggle("hidden", stage !== "outcome");
  }

  function enterLevel() {
    const level = levels[state.level];
    state.enemyMaxHp = level.enemy.hp;
    state.enemyHp = level.enemy.hp;
    state.enemyShield = 0;
    state.shield = 0;
    state.turn = 1;
    renderScene();
    $("choice-list").replaceChildren(...level.choices.map((choice, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice";
      button.innerHTML = `<strong>${choice.title}</strong><span>${choice.detail}</span>`;
      button.addEventListener("click", () => choose(index));
      return button;
    }));
    show("choice");
    speak(level.intro);
  }

  function choose(index) {
    const choice = levels[state.level].choices[index];
    switch (choice.effect) {
      case "free": state.deck.push("light"); state.hp = Math.min(state.maxHp, state.hp + 4); break;
      case "seal": state.deck.push("ray"); state.enemyHp -= 4; break;
      case "witch": state.maxHp += 8; state.hp = Math.min(state.maxHp, state.hp + 8); break;
      case "fountain": state.deck.push("fury"); state.hp = Math.min(state.maxHp, state.hp + 5); break;
      case "name": state.enemyHp -= 8; break;
      case "challenge": state.maxEnergy = 4; break;
    }
    state.energy = state.maxEnergy;
    state.shield = 0;
    drawHand();
    $("battle-message").textContent = choice.line;
    show("battle");
    renderBattle();
    speak(choice.line);
  }

  function renderBattle() {
    renderStats();
    $("energy").textContent = `✦ ${state.energy} energía`;
    $("cards").replaceChildren(...state.hand.map((cardId, index) => {
      const card = cards[cardId];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "card";
      button.disabled = card.cost > state.energy;
      button.innerHTML = `<span class="card-cost">${card.cost}</span><span class="card-icon">${card.icon}</span><strong>${card.name}</strong><small>${card.text}</small>`;
      button.addEventListener("click", () => playCard(index));
      return button;
    }));
    $("end-turn-button").disabled = false;
  }

  function playCard(index) {
    if (state.stage !== "battle") return;
    const card = cards[state.hand[index]];
    if (!card || card.cost > state.energy) return;
    state.energy -= card.cost;
    state.hand.splice(index, 1);
    if (card.attack) {
      const result = strikeEnemy(state.enemyHp, state.enemyShield, card.attack, card.pierce);
      state.enemyHp = result.hp;
      state.enemyShield = result.shield;
      animate("hero", "enemy");
    }
    if (card.shield) state.shield += card.shield;
    if (card.heal) state.hp = Math.min(state.maxHp, state.hp + card.heal);
    if (card.energy) state.energy += card.energy;
    $("battle-message").textContent = `Usaste ${card.name}.`;
    if (state.enemyHp === 0) return finishBattle();
    renderBattle();
  }

  function endTurn() {
    if (state.stage !== "battle") return;
    const enemy = levels[state.level].enemy;
    if (state.turn % 3 === 0) {
      state.enemyShield = 5;
      $("battle-message").textContent = `${enemy.name} se protege con 5 de defensa.`;
    } else {
      const result = takeDamage(state.hp, state.shield, enemy.damage);
      state.hp = result.hp;
      $("battle-message").textContent = `${enemy.name} ataca: ${enemy.damage - result.blocked} de daño.`;
      animate("enemy", "hero");
    }
    state.shield = 0;
    if (state.hp === 0) {
      $("hero").classList.add("defeat");
      renderStats();
      return showOutcome("DERROTA", "La mazmorra te venció", "Las cartas caen al suelo. Tu historia puede comenzar de nuevo.", "Volver a intentar", startGame);
    }
    state.turn++;
    state.energy = state.maxEnergy;
    drawHand();
    renderBattle();
  }

  function finishBattle() {
    $("enemy").classList.add("defeat");
    if (state.level === levels.length - 1) {
      showOutcome("VICTORIA", "La ceniza se disipa", "Has vencido al rey y atravesado las tres mazmorras. Esta es solo la primera historia de Gurrugame.", "Jugar de nuevo", startGame);
      speak("Has vencido al rey de ceniza. Tu leyenda apenas comienza.");
    } else {
      showOutcome("MAZMORRA SUPERADA", "El camino continúa", "El guardián ha caído. Recuperas 6 puntos de vida antes de entrar en la siguiente mazmorra.", "Siguiente nivel →", nextLevel);
      speak("El camino continúa. La siguiente mazmorra te espera.");
    }
    renderStats();
  }

  function showOutcome(kicker, title, description, button, action) {
    show("outcome");
    $("outcome-kicker").textContent = kicker;
    $("outcome-title").textContent = title;
    $("outcome-description").textContent = description;
    $("outcome-button").textContent = button;
    $("outcome-button").onclick = action;
  }

  function nextLevel() {
    state.level++;
    state.hp = Math.min(state.maxHp, state.hp + 6);
    enterLevel();
  }

  function startGame() {
    state = { stage: "choice", level: 0, hp: 36, maxHp: 36, shield: 0, enemyHp: 0, enemyMaxHp: 0, enemyShield: 0, maxEnergy: 3, energy: 3, turn: 1, deck: ["slash", "slash", "guard", "guard", "spark", "heal", "focus"], hand: [] };
    $("intro-screen").classList.add("hidden");
    $("game-screen").classList.remove("hidden");
    $("hero").classList.remove("defeat");
    enterLevel();
  }

  $("start-button").addEventListener("click", startGame);
  $("end-turn-button").addEventListener("click", endTurn);
  $("voice-button").addEventListener("click", () => {
    voicesOn = !voicesOn;
    $("voice-button").setAttribute("aria-pressed", String(!voicesOn));
    $("voice-button").setAttribute("aria-label", voicesOn ? "Desactivar voces" : "Activar voces");
    if (!voicesOn && window.speechSynthesis) speechSynthesis.cancel();
    else speak("Las voces de Gurrugame están activadas.");
  });

  window.__OHMYGAME_PLAYTEST__ = { snapshot: () => state ? { stage: state.stage, level: state.level + 1, hp: state.hp, enemyHp: state.enemyHp, energy: state.energy, hand: state.hand } : { stage: "intro" } };
}
