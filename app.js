const QUESTIONS = [
  { zh: "我爱她。", answers: ["La amo.", "Io la amo."] },
  { zh: "我给她打电话。", answers: ["Le telefono.", "Io le telefono."] },
  { zh: "我认识他们。", answers: ["Li conosco.", "Io li conosco."] },
  { zh: "我给他们写了一封信。", answers: ["Gli ho scritto una lettera.", "Io gli ho scritto una lettera.", "Ho scritto loro una lettera.", "Io ho scritto loro una lettera."] },
  { zh: "我帮助你。", answers: ["Ti aiuto.", "Io ti aiuto."] },
  { zh: "我给你买了一本书。", answers: ["Ti ho comprato un libro.", "Io ti ho comprato un libro.", "Ho comprato un libro per te.", "Io ho comprato un libro per te."] },
  { zh: "我邀请她。", answers: ["La invito.", "Io la invito."] },
  { zh: "我跟她说话。", answers: ["Le parlo.", "Io le parlo."] },
  { zh: "我看见他们。", answers: ["Li vedo.", "Io li vedo."] },
  { zh: "我回答了他们。", answers: ["Gli ho risposto.", "Io gli ho risposto.", "Ho risposto loro.", "Io ho risposto loro."] },
  { zh: "我每天都给他发消息。", answers: ["Gli mando un messaggio ogni giorno.", "Gli invio un messaggio ogni giorno.", "Ogni giorno gli mando un messaggio.", "Ogni giorno gli invio un messaggio.", "Io gli mando un messaggio ogni giorno.", "Io gli invio un messaggio ogni giorno."] },
  { zh: "我昨天见到了她。", answers: ["L'ho vista ieri.", "Ieri l'ho vista.", "Io l'ho vista ieri."] },
  { zh: "我们经常帮助他们。", answers: ["Li aiutiamo spesso.", "Spesso li aiutiamo.", "Noi li aiutiamo spesso.", "Noi spesso li aiutiamo."] },
  { zh: "她给我讲了一个秘密。", answers: ["Mi ha detto un segreto.", "Mi ha raccontato un segreto.", "Lei mi ha detto un segreto.", "Lei mi ha raccontato un segreto."] },
  { zh: "我不认识他。", answers: ["Non lo conosco.", "Io non lo conosco."] },
  { zh: "你可以给我打电话吗？", answers: ["Mi puoi telefonare?", "Puoi telefonarmi?", "Puoi chiamarmi?", "Mi puoi chiamare?", "Tu mi puoi telefonare?", "Tu puoi telefonarmi?", "Tu puoi chiamarmi?", "Tu mi puoi chiamare?"] },
  { zh: "老师问了我们一个问题。", answers: ["L'insegnante ci ha fatto una domanda.", "Il professore ci ha fatto una domanda.", "La professoressa ci ha fatto una domanda.", "Il docente ci ha fatto una domanda.", "La docente ci ha fatto una domanda."] },
  { zh: "我们邀请了你们。", answers: ["Vi abbiamo invitato.", "Vi abbiamo invitati.", "Vi abbiamo invitate.", "Noi vi abbiamo invitato.", "Noi vi abbiamo invitati.", "Noi vi abbiamo invitate."] },
  { zh: "我给她送了一束花。", answers: ["Le ho regalato un mazzo di fiori.", "Io le ho regalato un mazzo di fiori."] },
  { zh: "你为什么不回答我？", answers: ["Perché non mi rispondi?", "Perché tu non mi rispondi?"] },
  { zh: "我在车站等他们。", answers: ["Li aspetto alla stazione.", "Io li aspetto alla stazione."] },
  { zh: "他给我们推荐了这家餐厅。", answers: ["Ci ha consigliato questo ristorante.", "Lui ci ha consigliato questo ristorante."] },
  { zh: "我已经告诉你们这件事了。", answers: ["Vi ho già detto questa cosa.", "Ve l'ho già detto.", "Io vi ho già detto questa cosa.", "Io ve l'ho già detto."] },
  { zh: "你能陪她去医院吗？", answers: ["Puoi accompagnarla in ospedale?", "La puoi accompagnare in ospedale?", "Tu puoi accompagnarla in ospedale?", "Tu la puoi accompagnare in ospedale?"] },
  { zh: "我们给他们解释了这个问题。", answers: ["Gli abbiamo spiegato il problema.", "Abbiamo spiegato loro il problema.", "Noi gli abbiamo spiegato il problema.", "Noi abbiamo spiegato loro il problema."] },
  { zh: "给她打电话！", answers: ["Telefonale!", "Chiamala!"] },
  { zh: "邀请他们！", answers: ["Invitali!"] },
  { zh: "告诉我实话！", answers: ["Dimmi la verità!"] },
  { zh: "帮帮我们！", answers: ["Aiutaci!"] },
  { zh: "给他写封信！", answers: ["Scrivigli una lettera!"] }
];

const STORAGE_KEY = "pronomi-atoni-progress-v2";
const LEGACY_STORAGE_KEY = "pronomi-atoni-progress-v1";
const GROUP_SIZE = 5;
const GROUP_COUNT = QUESTIONS.length / GROUP_SIZE;
const emptyEntry = () => ({ value: "", status: "", hadWrong: false, lastWrong: "" });
let state = loadState();

const el = {
  practice: document.querySelector("#practiceSection"), results: document.querySelector("#resultsSection"),
  progress: document.querySelector("#progressLabel"), range: document.querySelector("#rangeLabel"), section: document.querySelector("#sectionLabel"), bar: document.querySelector("#progressBar"),
  kicker: document.querySelector("#questionKicker"), title: document.querySelector("#groupTitle"), list: document.querySelector("#questionList"), note: document.querySelector("#groupNote"),
  check: document.querySelector("#checkGroupButton"), reveal: document.querySelector("#revealGroupButton"),
  prev: document.querySelector("#prevGroupButton"), next: document.querySelector("#nextGroupButton"), groups: document.querySelector("#groupNav"),
  reset: document.querySelector("#resetButton"), return: document.querySelector("#returnButton"),
  correct: document.querySelector("#correctCount"), wrong: document.querySelector("#wrongCount"), score: document.querySelector("#scoreValue"),
  message: document.querySelector("#resultMessage"), reviewCount: document.querySelector("#reviewCount"), mistakes: document.querySelector("#mistakeList")
};

function loadState() {
  try {
    const currentSave = localStorage.getItem(STORAGE_KEY);
    const legacySave = localStorage.getItem(LEGACY_STORAGE_KEY);
    const saved = JSON.parse(currentSave || legacySave);
    if (saved && Array.isArray(saved.entries) && saved.entries.length === QUESTIONS.length) {
      const savedGroup = Number.isInteger(saved.currentGroup) ? saved.currentGroup : Math.floor((saved.current || 0) / GROUP_SIZE);
      return {
        currentGroup: Math.min(Math.max(savedGroup, 0), GROUP_COUNT - 1),
        entries: saved.entries.map(entry => ({ ...emptyEntry(), ...entry })),
        revealedGroups: Array.from({ length: GROUP_COUNT }, (_, group) => Boolean(saved.revealedGroups?.[group])),
        resultsOpen: Boolean(saved.resultsOpen) && saved.entries.every(entry => entry.status === "correct")
      };
    }
  } catch (_) {}
  return { currentGroup: 0, entries: QUESTIONS.map(emptyEntry), revealedGroups: Array(GROUP_COUNT).fill(false), resultsOpen: false };
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
}

function normalize(value) {
  return value
    .normalize("NFC")
    .replace(/[‘’`´]/g, "'")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\s*'\s*/g, "'")
    .replace(/[.!?。！？]+\s*$/g, "")
    .trim()
    .toLocaleLowerCase("it-IT");
}

function isCorrect(index, value) {
  const candidate = normalize(value);
  return Boolean(candidate) && QUESTIONS[index].answers.some(answer => normalize(answer) === candidate);
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

function groupBounds(group = state.currentGroup) {
  const start = group * GROUP_SIZE;
  return { start, end: start + GROUP_SIZE };
}

function isGroupComplete(group = state.currentGroup) {
  const { start, end } = groupBounds(group);
  return state.entries.slice(start, end).every(entry => entry.status === "correct");
}

function firstIncompleteGroup() {
  for (let group = 0; group < GROUP_COUNT; group += 1) {
    if (!isGroupComplete(group)) return group;
  }
  return GROUP_COUNT - 1;
}

function render() {
  if (state.resultsOpen) { renderResults(); return; }
  el.practice.hidden = false;
  el.results.hidden = true;
  const group = state.currentGroup;
  const { start, end } = groupBounds();
  const isImperative = group === GROUP_COUNT - 1;

  el.progress.textContent = `第 ${group + 1} 组 / 共 ${GROUP_COUNT} 组`;
  el.range.textContent = `第 ${start + 1}—${end} 题 / 共 ${QUESTIONS.length} 题`;
  el.section.textContent = isImperative ? "命令式与代词" : "翻译练习";
  el.bar.style.width = `${((group + 1) / GROUP_COUNT) * 100}%`;
  el.kicker.textContent = isImperative ? "请用命令式翻译" : "请翻译成意大利语";
  el.title.textContent = isImperative ? "最后一组 · 命令式" : `第 ${group + 1} 组练习`;
  el.list.innerHTML = QUESTIONS.slice(start, end).map((question, offset) => renderQuestion(question, start + offset)).join("");

  const complete = isGroupComplete();
  const correctInGroup = state.entries.slice(start, end).filter(entry => entry.status === "correct").length;
  if (complete) {
    el.note.className = "group-note complete";
    el.note.textContent = group === GROUP_COUNT - 1 ? "本组全部正确，可以查看练习结果。" : "本组 5 题全部正确，下一组已解锁。";
  } else if (correctInGroup > 0) {
    el.note.className = "group-note pending";
    el.note.textContent = `本组已答对 ${correctInGroup} / ${GROUP_SIZE} 题。修改后可以再次统一检查。`;
  } else {
    el.note.className = "group-note";
    el.note.textContent = "请完成上面 5 题，再统一检查本组答案。";
  }

  el.prev.disabled = group === 0;
  el.next.disabled = !complete;
  el.next.textContent = group === GROUP_COUNT - 1 ? "查看结果 →" : "下一组 →";
  renderGroupNav();
}

function renderQuestion(question, index) {
  const entry = state.entries[index];
  const statusClass = entry.status === "correct" ? "is-correct" : entry.status ? "is-wrong" : "";
  const showAnswer = state.revealedGroups[state.currentGroup] || entry.status === "revealed";
  let feedback = "";
  if (entry.status === "correct") {
    feedback = '<div class="feedback show correct" role="status"><strong>回答正确！Ottimo.</strong></div>';
  } else if (entry.status === "wrong") {
    feedback = '<div class="feedback show wrong" role="status"><strong>再想一想。</strong><span>答案还不完全正确，修改后可以再次检查。</span></div>';
  }
  const answerReveal = showAnswer ? `<div class="feedback answer-reveal show revealed"><strong>参考答案</strong><code>${escapeHtml(question.answers[0])}</code></div>` : "";

  return `<article class="question-card question-item" data-question-index="${index}">
    <div class="question-number">${String(index + 1).padStart(2, "0")}</div>
    <h3>${escapeHtml(question.zh)}</h3>
    <label for="answer-${index}">你的答案</label>
    <textarea id="answer-${index}" data-answer-index="${index}" class="${statusClass}" rows="2" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Scrivi qui la frase completa…">${escapeHtml(entry.value)}</textarea>
    ${feedback}
    ${answerReveal}
  </article>`;
}

function renderGroupNav() {
  const firstIncomplete = firstIncompleteGroup();
  el.groups.innerHTML = Array.from({ length: GROUP_COUNT }, (_, group) => {
    const complete = isGroupComplete(group);
    const isCurrent = group === state.currentGroup;
    const locked = group > firstIncomplete;
    const classes = [isCurrent ? "active" : "", complete ? "correct" : "", locked ? "locked" : ""].filter(Boolean).join(" ");
    return `<button type="button" class="${classes}" data-group="${group}" ${locked ? "disabled" : ""} aria-label="第 ${group + 1} 组${isCurrent ? "，当前组" : ""}${locked ? "，未解锁" : ""}">${group + 1}</button>`;
  }).join("");
}

function syncVisibleAnswers() {
  el.list.querySelectorAll("textarea[data-answer-index]").forEach(input => {
    state.entries[Number(input.dataset.answerIndex)].value = input.value;
  });
}

function checkGroup() {
  syncVisibleAnswers();
  const { start, end } = groupBounds();
  let firstWrongIndex = -1;
  for (let index = start; index < end; index += 1) {
    const entry = state.entries[index];
    if (isCorrect(index, entry.value)) {
      entry.status = "correct";
    } else {
      entry.status = "wrong";
      entry.hadWrong = true;
      entry.lastWrong = entry.value.trim() || "（未作答）";
      if (firstWrongIndex === -1) firstWrongIndex = index;
    }
  }
  saveState();
  render();
  if (firstWrongIndex !== -1) {
    requestAnimationFrame(() => document.querySelector(`#answer-${firstWrongIndex}`)?.focus({ preventScroll: true }));
  }
}

function revealGroup() {
  syncVisibleAnswers();
  const { start, end } = groupBounds();
  state.revealedGroups[state.currentGroup] = true;
  for (let index = start; index < end; index += 1) {
    const entry = state.entries[index];
    if (entry.status !== "correct") {
      entry.status = "revealed";
      entry.hadWrong = true;
      if (!entry.lastWrong) entry.lastWrong = entry.value.trim() || "（未作答）";
    }
  }
  saveState();
  render();
}

function goToGroup(group) {
  syncVisibleAnswers();
  const firstIncomplete = firstIncompleteGroup();
  if (group < 0 || group >= GROUP_COUNT || group > firstIncomplete) return;
  state.currentGroup = group;
  saveState();
  render();
  window.scrollTo({ top: el.practice.offsetTop - 16, behavior: "smooth" });
}

function finish() {
  syncVisibleAnswers();
  if (!state.entries.every(entry => entry.status === "correct")) return;
  state.resultsOpen = true;
  saveState();
  renderResults();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderResults() {
  el.practice.hidden = true;
  el.results.hidden = false;
  const correctCount = state.entries.filter(entry => entry.status === "correct").length;
  const wrongCount = QUESTIONS.length - correctCount;
  const score = Math.round((correctCount / QUESTIONS.length) * 100);
  const mistakes = state.entries.map((entry, index) => ({ entry, index })).filter(({ entry }) => entry.hadWrong || entry.status !== "correct");

  el.correct.textContent = correctCount;
  el.wrong.textContent = wrongCount;
  el.score.textContent = score;
  el.message.textContent = score === 100 ? "全部掌握，太棒了！下面仍保留曾经答错的题，方便回顾。" : "规则总结现在已经解锁。回顾错题后，你可以返回练习继续订正。";
  el.reviewCount.textContent = mistakes.length ? `${mistakes.length} 道需要回顾` : "无错题";
  el.mistakes.innerHTML = mistakes.length ? mistakes.map(({ entry, index }) => {
    const fixed = entry.status === "correct";
    const learnerAnswer = entry.lastWrong || entry.value.trim() || "（未作答）";
    return `<article class="mistake-item">
      <div class="mistake-meta"><span>第 ${index + 1} 题</span><span class="mistake-status ${fixed ? "fixed" : ""}">${fixed ? "已订正" : entry.status === "revealed" ? "查看过答案" : "待订正"}</span></div>
      <h4>${escapeHtml(QUESTIONS[index].zh)}</h4>
      <div class="answer-pair">
        <p><span>你的答案</span><code>${escapeHtml(learnerAnswer)}</code></p>
        <p><span>正确答案</span><code>${escapeHtml(QUESTIONS[index].answers[0])}</code></p>
      </div>
    </article>`;
  }).join("") : '<p class="empty-review">没有错题，Complimenti!</p>';
}

el.list.addEventListener("input", event => {
  const input = event.target.closest("textarea[data-answer-index]");
  if (!input) return;
  const index = Number(input.dataset.answerIndex);
  const entry = state.entries[index];
  entry.value = input.value;
  if (entry.status) entry.status = "";
  saveState();
  input.className = "";
  input.closest(".question-item").querySelector(".feedback:not(.answer-reveal)")?.remove();
  el.next.disabled = true;
  el.note.className = "group-note";
  el.note.textContent = "内容已修改，请重新检查本组答案。";
});
el.check.addEventListener("click", checkGroup);
el.reveal.addEventListener("click", revealGroup);
el.prev.addEventListener("click", () => goToGroup(state.currentGroup - 1));
el.next.addEventListener("click", () => state.currentGroup === GROUP_COUNT - 1 ? finish() : goToGroup(state.currentGroup + 1));
el.groups.addEventListener("click", event => {
  const button = event.target.closest("button[data-group]");
  if (button && !button.disabled) goToGroup(Number(button.dataset.group));
});
el.return.addEventListener("click", () => { state.resultsOpen = false; state.currentGroup = GROUP_COUNT - 1; saveState(); render(); window.scrollTo({ top: el.practice.offsetTop - 16, behavior: "smooth" }); });
el.reset.addEventListener("click", () => {
  if (window.confirm("确定要清除所有答案并重新开始吗？")) {
    state = { currentGroup: 0, entries: QUESTIONS.map(emptyEntry), revealedGroups: Array(GROUP_COUNT).fill(false), resultsOpen: false };
    saveState(); render(); window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

window.__exercise = { QUESTIONS, normalize, isCorrect, isGroupComplete };
render();
