
// Utilidades
function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function tfToMC(q){
  return {
    question: q.question,
    options: ["Verdadero","Falso"],
    // true => index 0, false => index 1
    answer: q.answer ? 0 : 1,
    source: q.source || ""
  };
}

function normalizeMC(q){
  return {
    question: q.question,
    options: q.options.slice(),
    answer: q.answer,
    source: q.source || ""
  };
}

// Estado global
let quiz = {
  questions: [],
  index: 0,
  answers: [] // índice marcado por el usuario
};

const els = {
  setup: document.getElementById("setup"),
  mode: document.getElementById("mode"),
  count: document.getElementById("count"),
  startBtn: document.getElementById("startBtn"),
  quiz: document.getElementById("quiz"),
  qtext: document.getElementById("qtext"),
  options: document.getElementById("options"),
  source: document.getElementById("source"),
  progress: document.getElementById("progress"),
  nextBtn: document.getElementById("nextBtn"),
  prevBtn: document.getElementById("prevBtn"),
  results: document.getElementById("results"),
  scoreLine: document.getElementById("scoreLine"),
  reviewList: document.getElementById("reviewList"),
  restartBtn: document.getElementById("restartBtn")
};

function buildPool(mode){
  // window.baseTf, window.baseMc vienen del banco de preguntas
  const tf = (window.baseTf || []).map(tfToMC);
  const mc = (window.baseMc || []).map(normalizeMC);

  if(mode==="tf") return tf;
  if(mode==="mc") return mc;
  return tf.concat(mc);
}

function startQuiz(){
  const mode = els.mode.value;
  let n = parseInt(els.count.value,10);
  if(!Number.isFinite(n) || n<1) n = 10;

  let pool = buildPool(mode);
  if(pool.length === 0){
    alert("No hay preguntas en el banco. Asegúrate de cargar 'control3_questions.js'.");
    return;
  }

  shuffle(pool);
  quiz.questions = pool.slice(0, Math.min(n, pool.length));
  quiz.index = 0;
  quiz.answers = new Array(quiz.questions.length).fill(null);

  els.setup.classList.add("hidden");
  els.results.classList.add("hidden");
  els.quiz.classList.remove("hidden");
  renderCurrent();
}

function renderCurrent(){
  const i = quiz.index;
  const q = quiz.questions[i];
  els.qtext.textContent = q.question;
  els.source.textContent = q.source ? `Fuente: ${q.source}` : "";
  els.progress.textContent = `Pregunta ${i+1} de ${quiz.questions.length}`;

  // Render opciones
  els.options.innerHTML = "";
  q.options.forEach((opt,idx)=>{
    const div = document.createElement("div");
    div.className = "option";
    div.textContent = opt;
    if(quiz.answers[i] === idx) div.classList.add("selected");
    div.onclick = ()=>{
      quiz.answers[i] = idx;
      Array.from(els.options.children).forEach(el=>el.classList.remove("selected"));
      div.classList.add("selected");
    };
    els.options.appendChild(div);
  });

  // Botones
  els.prevBtn.disabled = i===0;
  els.nextBtn.textContent = (i === quiz.questions.length-1) ? "Finalizar" : "Siguiente";
}

function next(){
  if(quiz.index === quiz.questions.length-1){
    finish();
  }else{
    quiz.index++;
    renderCurrent();
  }
}

function prev(){
  if(quiz.index > 0){
    quiz.index--;
    renderCurrent();
  }
}

function finish(){
  // Calcular puntaje
  let correct = 0;
  const review = [];
  quiz.questions.forEach((q,idx)=>{
    const ans = quiz.answers[idx];
    const ok = ans === q.answer;
    if(ok) correct++;
    review.push({q, ans, ok});
  });

  const total = quiz.questions.length;
  const pct = Math.round((correct/total)*100);

  els.quiz.classList.add("hidden");
  els.results.classList.remove("hidden");
  els.scoreLine.textContent = `Correctas: ${correct}/${total} (${pct}%)`;

  // Render revisión
  els.reviewList.innerHTML = "";
  review.forEach((item,idx)=>{
    const li = document.createElement("li");
    const your = (item.ans == null) ? "(sin responder)" : `Tu respuesta: ${item.q.options[item.ans]}`;
    const corr = `Correcta: ${item.q.options[item.q.answer]}`;
    li.innerHTML = `<strong>${idx+1}. ${item.q.question}</strong><br>${your}<br>${corr}${item.q.source ? `<br><span class="muted">Fuente: ${item.q.source}</span>` : ""}`;
    els.reviewList.appendChild(li);
  });
}

els.startBtn.onclick = startQuiz;
els.nextBtn.onclick = next;
els.prevBtn.onclick = prev;
els.restartBtn.onclick = ()=>{
  els.results.classList.add("hidden");
  els.setup.classList.remove("hidden");
};
