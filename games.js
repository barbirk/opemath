// ===================================================
// GAMES.JS — 18 World-Class Mini-Game Renderers & Logic
// Enhanced Pedagogy, Interactions, and Content
// ===================================================

// ---------- HELPERS ----------
function colorExpr(expr) {
  return expr
    .replace(/\(/g, '<span class="color-op-parens">(</span>')
    .replace(/\)/g, '<span class="color-op-parens">)</span>')
    .replace(/\^([0-9]+)/g, '<span class="color-op-exp"><sup>$1</sup></span>')
    .replace(/×/g, '<span class="color-op-mult">×</span>')
    .replace(/÷/g, '<span class="color-op-div">÷</span>')
    .replace(/\+/g, '<span class="color-op-add">+</span>')
    .replace(/−/g, '<span class="color-op-sub">−</span>');
}

function makeDots(total, current) {
  return Array.from({ length: total }, (_, i) => {
    const cls = i < current ? 'done' : i === current ? 'current' : '';
    return `<div class="dot ${cls}"></div>`;
  }).join('');
}

function feedbackCorrect(zone, msg) {
  zone.className = 'feedback-zone correct';
  zone.innerHTML = msg;
}

function feedbackWrong(zone, msg) {
  zone.className = 'feedback-zone wrong';
  zone.innerHTML = msg;
  zone.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 400 });
}

function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ---------- GAME 1: Math Traffic System (Enhanced) ----------
function renderGame1(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.quiz.length;
  
  function renderQuiz() {
    onProgress(qi, total);
    const q = gd.quiz[qi];
    const shuffledOps = shuffleArray(q.ops);
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="pyramid">
            ${gd.tiers.map(t => `
              <div class="pyramid-tier ${t.cls}">
                ${t.label}
                <span class="tier-badge">${t.badge}</span>
              </div>`).join('<div class="pyramid-arrow">▼</div>')}
          </div>
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(q.q)}</div>
          <p style="text-align:center;color:var(--accent3);margin-bottom:16px;font-weight:800;font-size:1.1rem">${L.tapFirst || 'Tap the operation that goes FIRST'}</p>
          <div class="options-grid">
            ${shuffledOps.map(op => `<button class="option-btn" data-op="${op}">${op === '()' ? '( )' : op.startsWith('^') ? 'x' + op.replace('^', '<sup>') + '</sup>' : op}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb1"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.op;
        const fb = container.querySelector('#fb1');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (chosen === q.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => {
            qi++;
            if (qi >= total) onWin();
            else renderQuiz();
          }, 1600);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1800);
        }
      });
    });
  }
  renderQuiz();
}

// ---------- GAME 2: Cover Trick (Enhanced) ----------
function renderGame2(container, L, gd, onWin, onProgress) {
  let qi = 0, step = 0;
  const total = gd.quiz.length;
  
  function renderStep() {
    onProgress(qi, total);
    const qz = gd.quiz[qi];
    const s = qz.steps[step];
    const isCover = s.action === 'cover';
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(qz.expr)}</div>
          ${isCover ? `
            <p style="text-align:center;color:var(--accent3);font-weight:800;margin:16px 0;font-size:1.1rem">👆 ${L.tapReveal || 'Tap the covered part to reveal it!'}</p>
            <div class="expr">
              ${qz.expr.replace(s.part, `<span class="covered" id="cover-tap">▓▓▓▓</span>`)}
            </div>
            <div style="text-align:center;margin-top:20px"><button id="hint-btn-2" class="btn btn-secondary" style="padding:10px 20px;font-size:0.95rem">💡 ${L.showHint || 'Show Hint'}</button></div>
            <p id="hint-txt-2" style="text-align:center;color:var(--text-muted);margin-top:12px;display:none;font-weight:700;padding:12px;background:var(--bg3);border-radius:var(--radius)">💡 ${L.solveFirst || 'Solve this first'}: ${s.doFirst}</p>
          ` : `
            <p style="text-align:center;color:var(--accent4);font-weight:800;margin:16px 0;font-size:1.1rem">✅ ${L.nowSolve || 'Now solve'}: <strong>${s.expr}</strong></p>
            <div class="options-grid">
              ${qz.choices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
            </div>
          `}
          <div class="feedback-zone" id="fb2"></div>
        </div>
      </div>`;
    
    if (isCover) {
      const cov = container.querySelector('#cover-tap');
      const hintBtn = container.querySelector('#hint-btn-2');
      const hintTxt = container.querySelector('#hint-txt-2');
      
      if (hintBtn) {
        hintBtn.addEventListener('click', () => {
          hintBtn.style.display = 'none';
          hintTxt.style.display = 'block';
        });
      }
      
      cov && cov.addEventListener('click', () => {
        cov.textContent = s.part;
        cov.classList.add('revealed');
        setTimeout(() => { step = 1; renderStep(); }, 1000);
      });
    } else {
      container.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const fb = container.querySelector('#fb2');
          container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
          
          if (Number(btn.dataset.val) === s.answer) {
            btn.classList.add('correct-ans');
            feedbackCorrect(fb, `✅ ${s.expr} = ${s.answer}`);
            setTimeout(() => {
              qi++; step = 0;
              if (qi >= total) onWin();
              else renderStep();
            }, 1600);
          } else {
            btn.classList.add('wrong-ans');
            feedbackWrong(fb, L.wrong);
            setTimeout(() => { 
              container.querySelectorAll('.option-btn').forEach(b => { 
                b.disabled = false; 
                b.classList.remove('wrong-ans', 'correct-ans'); 
              }); 
              fb.className = 'feedback-zone'; 
              fb.textContent = ''; 
            }, 1400);
          }
        });
      });
    }
  }
  renderStep();
}

// ---------- GAME 3: Color Code It! (Enhanced) ----------
function renderGame3(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.quiz.length;
  
  function renderQ() {
    onProgress(qi, total);
    const q = gd.quiz[qi];
    const shuffledChoices = shuffleArray(q.choices.map((c, i) => ({ text: c, idx: i })));
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-bottom:24px">
            <span style="background:rgba(167,139,250,0.15);border:2px solid #a78bfa;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#a78bfa">🟣 ${gd.legendParens}</span>
            <span style="background:rgba(245,158,11,0.12);border:2px solid #f59e0b;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#f59e0b">🟠 ${gd.legendExp}</span>
            <span style="background:rgba(56,189,248,0.12);border:2px solid #38bdf8;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#38bdf8">🔵 ${gd.legendMult}</span>
            <span style="background:rgba(251,113,133,0.1);border:2px solid #fb7185;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#fb7185">🩷 ${gd.legendAdd}</span>
          </div>
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(q.expr)}</div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin:16px 0;font-size:1.1rem">${gd.instrTap || 'Which operation goes first?'}</p>
          <div class="options-grid">
            ${shuffledChoices.map(c => `<button class="option-btn" data-i="${c.idx}">${c.text}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb3"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb3');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (Number(btn.dataset.i) === q.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${L.correct}`);
          setTimeout(() => { 
            qi++; 
            qi >= total ? onWin() : renderQ(); 
          }, 1400);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, L.wrong);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1400);
        }
      });
    });
  }
  renderQ();
}

// ---------- GAME 4: Why the Rule Exists (Enhanced) ----------
function renderGame4(container, L, gd, onWin, onProgress) {
  let phase = 0;
  let qi = 0;
  const introQuestions = 1;
  const quizQuestions = gd.quiz.length;
  const total = introQuestions + quizQuestions;
  
  function renderIntro() {
    onProgress(0, total);
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="expr">${colorExpr(gd.problem)}</div>
          <p style="text-align:center;font-weight:800;margin:16px 0;color:var(--text-muted);font-size:1.1rem">${gd.question}</p>
          <div class="compare-grid">
            ${[gd.optionA, gd.optionB].map((opt, idx) => `
              <div class="compare-card" data-opt="${idx === 0 ? 'A' : 'B'}">
                <h3>${opt.label}</h3>
                <div style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted);margin-bottom:12px">${opt.expr}</div>
                ${opt.steps.map(s => `<div style="color:var(--text-muted);font-size:0.95rem;margin:6px 0">${s}</div>`).join('')}
                <div class="answer">= ${opt.result}</div>
              </div>`).join('')}
          </div>
          <div class="feedback-zone" id="fb4"></div>
        </div>
      </div>`;
    
    container.querySelectorAll('.compare-card').forEach(card => {
      card.addEventListener('click', () => {
        const fb = container.querySelector('#fb4');
        container.querySelectorAll('.compare-card').forEach(c => c.style.pointerEvents = 'none');
        
        if (card.dataset.opt === gd.correct) {
          card.classList.add('selected-right');
          feedbackCorrect(fb, `✅ ${gd.explain}`);
          setTimeout(() => { phase = 1; qi = 0; renderQuizItem(); }, 2200);
        } else {
          card.classList.add('selected-wrong');
          feedbackWrong(fb, `❌ ${gd.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.compare-card').forEach(c => { 
              c.style.pointerEvents = ''; 
              c.classList.remove('selected-right', 'selected-wrong'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1800);
        }
      });
    });
  }
  
  function renderQuizItem() {
    onProgress(introQuestions + qi, total);
    const q = gd.quiz[qi];
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header"><h2>${gd.title}</h2></div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(quizQuestions, qi)}</div>
          <div class="expr">${colorExpr(q.problem)}</div>
          <p style="text-align:center;font-weight:800;margin:16px 0;color:var(--text-muted);font-size:1.1rem">${gd.question}</p>
          <div class="compare-grid">
            <div class="compare-card" data-opt="A">
              <h3>${q.optA.label}</h3>
              <div style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted);margin:12px 0">${q.optA.expr}</div>
              <div class="answer">= ${q.optA.val}</div>
            </div>
            <div class="compare-card" data-opt="B">
              <h3>${q.optB.label}</h3>
              <div style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted);margin:12px 0">${q.optB.expr}</div>
              <div class="answer">= ${q.optB.val}</div>
            </div>
          </div>
          <div class="feedback-zone" id="fb4q"></div>
        </div>
      </div>`;
    
    container.querySelectorAll('.compare-card').forEach(card => {
      card.addEventListener('click', () => {
        const fb = container.querySelector('#fb4q');
        container.querySelectorAll('.compare-card').forEach(c => c.style.pointerEvents = 'none');
        
        if (card.dataset.opt === q.ans) {
          card.classList.add('selected-right');
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => { 
            qi++; 
            qi >= quizQuestions ? onWin() : renderQuizItem(); 
          }, 1800);
        } else {
          card.classList.add('selected-wrong');
          feedbackWrong(fb, `❌ ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.compare-card').forEach(c => { 
              c.style.pointerEvents = ''; 
              c.classList.remove('selected-right', 'selected-wrong'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1600);
        }
      });
    });
  }
  
  renderIntro();
}

// ---------- GAME 5: Find the First Op! (Enhanced) ----------
function renderGame5(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.quiz.length;
  
  function renderQ() {
    onProgress(qi, total);
    const q = gd.quiz[qi];
    const shuffledOps = shuffleArray(q.ops);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p style="color:var(--accent3);font-weight:800;font-size:1.1rem">${gd.instrFind}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(q.expr)}</div>
          <div class="flex-center mt-16" style="gap:24px;flex-wrap:wrap">
            ${shuffledOps.map(op => `<button class="btn btn-secondary" style="font-family:var(--font-head);font-size:1.8rem;padding:24px 40px;min-width:100px" data-first="${op.first}">${op.sym.startsWith('^') ? 'x²' : op.sym}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb5"></div>
      </div>`;
    
    container.querySelectorAll('[data-first]').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb5');
        container.querySelectorAll('[data-first]').forEach(b => b.disabled = true);
        
        if (btn.dataset.first === 'true') {
          btn.style.background = 'rgba(16,185,129,0.25)';
          btn.style.borderColor = '#10b981';
          btn.style.color = '#10b981';
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => { 
            qi++; 
            qi >= total ? onWin() : renderQ(); 
          }, 1600);
        } else {
          btn.style.background = 'rgba(244,63,94,0.2)';
          btn.style.borderColor = '#f43f5e';
          btn.style.color = '#f43f5e';
          feedbackWrong(fb, `❌ ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('[data-first]').forEach(b => { 
              b.disabled = false; 
              b.style = ''; 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1600);
        }
      });
    });
  }
  renderQ();
}

// ---------- GAME 6: Step Ladder (Enhanced) ----------
function renderGame6(container, L, gd, onWin, onProgress) {
  let qi = 0, rungIdx = 0;
  const total = gd.quiz.length;
  
  function renderLadder() {
    onProgress(qi, total);
    const qz = gd.quiz[qi];
    const rung = qz.rungs[rungIdx];
    const prevRungs = qz.rungs.slice(0, rungIdx);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div style="text-align:center;margin-bottom:20px">
            <span style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted)">${L.start || 'Start'}: </span>
            <span class="expr" style="display:inline-block;padding:10px 20px;font-size:1.5rem">${colorExpr(qz.start)}</span>
          </div>
          <div class="ladder">
            ${prevRungs.map((r) => `
              <div class="ladder-rung">
                <div class="ladder-step-label">${r.label}</div>
                <div class="ladder-card completed">
                  <div class="expr">${colorExpr(r.expr.replace('?', r.choices[r.choices.indexOf(r.ans)]))}</div>
                </div>
              </div>`).join('')}
            <div class="ladder-rung">
              <div class="ladder-step-label">${rung.label}</div>
              <div class="ladder-card">
                <div class="expr">${colorExpr(rung.expr)}</div>
              </div>
            </div>
          </div>
          <div class="options-grid mt-16">
            ${rung.choices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
          </div>
          <div class="feedback-zone" id="fb6"></div>
        </div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb6');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (Number(btn.dataset.val) === rung.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, L.correct);
          setTimeout(() => {
            rungIdx++;
            if (rungIdx >= qz.rungs.length) { 
              qi++; 
              rungIdx = 0; 
              qi >= total ? onWin() : renderLadder(); 
            } else {
              renderLadder();
            }
          }, 1200);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, L.wrong);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1400);
        }
      });
    });
  }
  renderLadder();
}

// ---------- GAME 7: Same Level Rule (Enhanced) ----------
function renderGame7(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.quiz.length;
  
  function renderQ() {
    onProgress(qi, total);
    const q = gd.quiz[qi];
    const shuffledChoices = shuffleArray(q.choices);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-bottom:20px">
            <span style="background:rgba(56,189,248,0.12);border:2px solid #38bdf8;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#38bdf8">⬅️ ${gd.ruleA}</span>
            <span style="background:rgba(251,113,133,0.1);border:2px solid #fb7185;border-radius:var(--radius);padding:10px 18px;font-size:0.9rem;font-weight:800;color:#fb7185">⬅️ ${gd.ruleB}</span>
          </div>
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(q.expr)}</div>
          <div style="text-align:center;margin-top:20px"><button id="hint-btn-7" class="btn btn-secondary" style="padding:10px 20px;font-size:0.95rem">💡 ${L.showSteps || 'Show Steps'}</button></div>
          <div id="hint-txt-7" style="display:none;flex-direction:column;gap:8px;margin:20px auto;max-width:360px;background:var(--bg3);border-radius:var(--radius);padding:18px">
            ${q.steps.map((s, i) => `<div style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted);display:flex;align-items:center;gap:10px"><span style="color:var(--accent2);font-weight:800">${i + 1}.</span>${colorExpr(s)}</div>`).join('')}
          </div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin:16px 0;font-size:1.2rem">= ?</p>
          <div class="options-grid">
            ${shuffledChoices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
          </div>
          <div class="feedback-zone" id="fb7"></div>
        </div>
      </div>`;
    
    const hintBtn = container.querySelector('#hint-btn-7');
    const hintTxt = container.querySelector('#hint-txt-7');
    if (hintBtn) {
      hintBtn.addEventListener('click', () => {
        hintBtn.style.display = 'none';
        hintTxt.style.display = 'flex';
      });
    }
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb7');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (Number(btn.dataset.val) === q.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => { 
            qi++; 
            qi >= total ? onWin() : renderQ(); 
          }, 1600);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1600);
        }
      });
    });
  }
  renderQ();
}

// ---------- GAME 8: Candy Groups (Enhanced) ----------
function renderGame8(container, L, gd, onWin, onProgress) {
  let si = 0, phase = 0;
  const total = gd.scenarios.length;
  
  function renderScene() {
    onProgress(si, total);
    const sc = gd.scenarios[si];
    
    if (phase === 0) {
      let groupsHtml = '';
      for (let g = 0; g < sc.groups; g++) {
        let candies = Array.from({ length: sc.perGroup }, () => `<span class="candy">${sc.candy}</span>`).join('');
        groupsHtml += `<div class="candy-group"><span class="candy-group-label">${L.group || 'Group'} ${g + 1}</span>${candies}</div>`;
        if (g < sc.groups - 1) groupsHtml += `<div class="candy-plus">×</div>`;
      }
      
      container.innerHTML = `
        <div class="game-box">
          <div class="game-header">
            <span class="game-emoji">${gd.emoji}</span>
            <h2>${gd.title}</h2>
            <p>${gd.desc}</p>
          </div>
          <div class="game-zone">
            <div class="game-progress">${makeDots(total, si)}</div>
            <div class="expr">${colorExpr(sc.expr)}</div>
            <div class="candy-stage">${groupsHtml}</div>
            <div style="text-align:center;margin:16px 0">
              <span style="font-family:var(--font-head);font-size:1.1rem;color:var(--text-muted)">${sc.steps[0]}</span>
            </div>
            <div class="flex-center mt-16">
              <button class="btn btn-primary" id="g8-next" style="padding:16px 32px;font-size:1.1rem">${L.next} ➜</button>
            </div>
          </div>
        </div>`;
      
      container.querySelector('#g8-next').addEventListener('click', () => { phase = 1; renderScene(); });
    } else {
      let extraHtml = Array.from({ length: sc.extra }, () => `<span class="candy">${sc.candy}</span>`).join('');
      const shuffledChoices = shuffleArray(sc.choices);
      
      container.innerHTML = `
        <div class="game-box">
          <div class="game-header"><h2>${gd.title}</h2></div>
          <div class="game-zone">
            <div class="game-progress">${makeDots(total, si)}</div>
            <div class="expr">${colorExpr(sc.expr)}</div>
            <div style="text-align:center;font-family:var(--font-head);font-size:1rem;color:var(--accent4);margin:12px 0">${sc.steps[0]}</div>
            <div style="text-align:center;font-family:var(--font-head);font-size:0.95rem;color:var(--text-muted);margin-bottom:12px">+ ${sc.extra} ${L.extra || 'extra'} ${sc.candy}</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:12px 0 20px">${extraHtml}</div>
            <p style="text-align:center;font-weight:800;color:var(--text-muted);margin-bottom:16px;font-size:1.1rem">${sc.question}</p>
            <div class="options-grid">
              ${shuffledChoices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
            </div>
            <div class="feedback-zone" id="fb8"></div>
          </div>
        </div>`;
      
      container.querySelectorAll('.option-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const fb = container.querySelector('#fb8');
          container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
          
          if (Number(btn.dataset.val) === sc.answer) {
            btn.classList.add('correct-ans');
            feedbackCorrect(fb, `✅ ${sc.steps[1]}`);
            setTimeout(() => { 
              si++; 
              phase = 0; 
              si >= total ? onWin() : renderScene(); 
            }, 1800);
          } else {
            btn.classList.add('wrong-ans');
            feedbackWrong(fb, L.wrong);
            setTimeout(() => { 
              container.querySelectorAll('.option-btn').forEach(b => { 
                b.disabled = false; 
                b.classList.remove('wrong-ans', 'correct-ans'); 
              }); 
              fb.className = 'feedback-zone'; 
              fb.textContent = ''; 
            }, 1400);
          }
        });
      });
    }
  }
  renderScene();
}

// ---------- GAME 9: Quick Practice! (Enhanced) ----------
function renderGame9(container, L, gd, onWin, onProgress) {
  let qi = 0, correct = 0, streak = 0;
  const total = gd.questions.length;
  
  function renderQ() {
    onProgress(qi, total);
    const q = gd.questions[qi];
    const shuffledChoices = shuffleArray(q.choices);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          ${streak > 1 ? `<div style="text-align:center;margin-bottom:12px"><span style="background:rgba(245,158,11,0.2);border:1px solid var(--accent3);border-radius:50px;padding:8px 18px;font-weight:800;color:var(--accent3)">🔥 ${streak} ${L.streak || 'streak'}!</span></div>` : ''}
          <div class="expr">${colorExpr(q.expr)}</div>
          <p style="text-align:center;color:var(--text-muted);margin:12px 0;font-size:1.3rem;font-family:var(--font-head)">= ?</p>
          <div class="options-grid">
            ${shuffledChoices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
          </div>
          <div class="feedback-zone" id="fb9"></div>
        </div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb9');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (Number(btn.dataset.val) === q.ans) {
          correct++;
          streak++;
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => { 
            qi++; 
            qi >= total ? onWin() : renderQ(); 
          }, 1500);
        } else {
          streak = 0;
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${L.wrong.replace('❌ ', '')} 💡 ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 2000);
        }
      });
    });
  }
  renderQ();
}

// ---------- GAME 10: Memory Match (Enhanced) ----------
function renderGame10(container, L, gd, onWin, onProgress) {
  const pairs = shuffleArray([...gd.pairs]).slice(0, 4);
  const cards = [];
  pairs.forEach((p, i) => {
    cards.push({ id: i, kind: 'rule', text: p.rule, pair: i });
    cards.push({ id: i + pairs.length, kind: 'example', text: p.example, pair: i });
  });
  cards.sort(() => Math.random() - 0.5);
  
  let flipped = [], matched = new Set(), attempts = 0;
  const totalPairs = pairs.length;

  function renderBoard() {
    onProgress(matched.size / 2, totalPairs);
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="memory-grid" id="mem-grid">
            ${cards.map((c, idx) => `
              <div class="mem-card${matched.has(c.pair + '_' + c.kind) ? ' flipped matched' : ''}" data-idx="${idx}">
                <div class="card-back">🃏</div>
                <div class="card-front" style="display:${matched.has(c.pair + '_' + c.kind) ? 'flex' : 'none'}">${c.text}</div>
              </div>`).join('')}
          </div>
          <p style="text-align:center;color:var(--text-muted);margin-top:16px;font-size:1rem;font-weight:700" id="mem-status">${matched.size / 2} / ${totalPairs} ${L.pairs || 'pairs'}</p>
          <div class="feedback-zone" id="fb10"></div>
        </div>
      </div>`;
    
    container.querySelectorAll('.mem-card').forEach(cardEl => {
      const idx = Number(cardEl.dataset.idx);
      if (matched.has(cards[idx].pair + '_' + cards[idx].kind)) return;
      cardEl.addEventListener('click', () => flipCard(cardEl, idx));
    });
  }

  function flipCard(el, idx) {
    if (flipped.length === 2 || flipped.find(f => f.idx === idx)) return;
    el.classList.add('flipped');
    el.querySelector('.card-front').style.display = 'flex';
    el.querySelector('.card-front').textContent = cards[idx].text;
    el.querySelector('.card-back').style.display = 'none';
    flipped.push({ el, idx });

    if (flipped.length === 2) {
      attempts++;
      const [a, b] = flipped;
      if (cards[a.idx].pair === cards[b.idx].pair && cards[a.idx].kind !== cards[b.idx].kind) {
        setTimeout(() => {
          a.el.classList.add('matched');
          b.el.classList.add('matched');
          matched.add(cards[a.idx].pair + '_' + cards[a.idx].kind);
          matched.add(cards[b.idx].pair + '_' + cards[b.idx].kind);
          flipped = [];
          const status = container.querySelector('#mem-status');
          if (status) status.textContent = `${matched.size / 2} / ${totalPairs} ${L.pairs || 'pairs'}`;
          if (matched.size === totalPairs * 2) setTimeout(onWin, 800);
          else renderBoard();
        }, 600);
      } else {
        setTimeout(() => {
          flipped.forEach(f => {
            f.el.classList.remove('flipped');
            f.el.querySelector('.card-front').style.display = 'none';
            f.el.querySelector('.card-back').style.display = '';
          });
          flipped = [];
        }, 1000);
      }
    }
  }

  renderBoard();
}


// ---------- GAME 11: Equation Builder ----------
// NEW: Drag-and-drop style game where students build expressions
function renderGame11(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.puzzles.length;
  let workspace = [];
  
  function renderPuzzle() {
    onProgress(qi, total);
    const p = gd.puzzles[qi];
    workspace = [];
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="equation-builder">
            <div class="builder-target">
              <div class="builder-target-label">${L.makeExpression || 'Build an expression that equals'}</div>
              <div class="builder-target-value">${p.target}</div>
            </div>
            <div class="builder-workspace" id="workspace">
              <span style="color:var(--text-muted);font-size:0.95rem">${L.tapTiles || 'Tap tiles to add them'}</span>
            </div>
            <div class="builder-tiles">
              ${p.tiles.map((t, i) => `<button class="builder-tile" data-tile="${t}" data-idx="${i}">${t}</button>`).join('')}
            </div>
          </div>
          <div class="flex-center mt-16" style="gap:12px">
            <button class="btn btn-secondary" id="clear-btn">${L.clear || 'Clear'}</button>
            <button class="btn btn-primary" id="check-btn">${L.check || 'Check'}</button>
          </div>
        </div>
        <div class="feedback-zone" id="fb11"></div>
      </div>`;
    
    function updateWorkspace() {
      const ws = container.querySelector('#workspace');
      if (workspace.length === 0) {
        ws.innerHTML = `<span style="color:var(--text-muted);font-size:0.95rem">${L.tapTiles || 'Tap tiles to add them'}</span>`;
      } else {
        ws.innerHTML = workspace.map(t => `<span style="font-family:var(--font-head);font-size:1.8rem;color:var(--text-bright);background:var(--accent1);padding:8px 16px;border-radius:var(--radius-sm)">${t}</span>`).join('');
      }
    }
    
    container.querySelectorAll('.builder-tile').forEach(tile => {
      tile.addEventListener('click', () => {
        const val = tile.dataset.tile;
        workspace.push(val);
        tile.classList.add('used');
        updateWorkspace();
      });
    });
    
    container.querySelector('#clear-btn').addEventListener('click', () => {
      workspace = [];
      container.querySelectorAll('.builder-tile').forEach(t => t.classList.remove('used'));
      updateWorkspace();
      const fb = container.querySelector('#fb11');
      fb.className = 'feedback-zone';
      fb.textContent = '';
    });
    
    container.querySelector('#check-btn').addEventListener('click', () => {
      const fb = container.querySelector('#fb11');
      const expr = workspace.join('');
      
      try {
        const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\^/g, '**');
        // eslint-disable-next-line no-new-func
        const result = Function('"use strict"; return (' + sanitized + ')')();
        
        if (Math.abs(result - p.target) < 0.001) {
          feedbackCorrect(fb, `✅ ${p.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderPuzzle(); }, 1800);
        } else {
          feedbackWrong(fb, `${L.equals || 'That equals'} ${result}. ${L.target || 'Target'}: ${p.target}`);
        }
      } catch (e) {
        feedbackWrong(fb, L.invalidExpression || 'Invalid expression. Check your order!');
      }
    });
  }
  renderPuzzle();
}

// ---------- GAME 12: Parentheses Master ----------
// NEW: Place parentheses to make equation true
function renderGame12(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.puzzles.length;
  let parenPositions = [];
  
  function renderPuzzle() {
    onProgress(qi, total);
    const p = gd.puzzles[qi];
    parenPositions = [];
    
    const parts = p.parts;
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="builder-target">
            <div class="builder-target-label">${L.placeParentheses || 'Place parentheses to make it equal'}</div>
            <div class="builder-target-value">${p.target}</div>
          </div>
          <div class="paren-placer" style="margin:24px 0">
            <div class="paren-expression" id="expression-display">
              ${parts.map((part, i) => `
                <span class="paren-slot" data-pos="${i}"></span>
                <span style="font-family:var(--font-head)">${part}</span>
              `).join('')}
              <span class="paren-slot" data-pos="${parts.length}"></span>
            </div>
          </div>
          <div class="paren-controls">
            <button class="paren-btn" data-type="open">(</button>
            <button class="paren-btn" data-type="close">)</button>
            <button class="btn btn-secondary" id="clear-paren">${L.clear || 'Clear'}</button>
          </div>
          <div class="flex-center mt-16">
            <button class="btn btn-primary" id="check-paren">${L.check || 'Check'}</button>
          </div>
        </div>
        <div class="feedback-zone" id="fb12"></div>
      </div>`;
    
    let selectedType = null;
    
    container.querySelectorAll('.paren-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.paren-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedType = btn.dataset.type;
      });
    });
    
    container.querySelectorAll('.paren-slot').forEach(slot => {
      slot.addEventListener('click', () => {
        if (!selectedType) return;
        const pos = parseInt(slot.dataset.pos);
        
        if (selectedType === 'open') {
          slot.textContent = '(';
          parenPositions.push({ pos, type: 'open' });
        } else {
          slot.textContent = ')';
          parenPositions.push({ pos, type: 'close' });
        }
        slot.classList.add('filled');
      });
    });
    
    container.querySelector('#clear-paren').addEventListener('click', () => {
      parenPositions = [];
      container.querySelectorAll('.paren-slot').forEach(s => {
        s.textContent = '';
        s.classList.remove('filled');
      });
      const fb = container.querySelector('#fb12');
      fb.className = 'feedback-zone';
      fb.textContent = '';
    });
    
    container.querySelector('#check-paren').addEventListener('click', () => {
      const fb = container.querySelector('#fb12');
      
      // Build expression with parentheses
      let expr = '';
      const sorted = [...parenPositions].sort((a, b) => a.pos - b.pos);
      let partIdx = 0;
      
      for (let i = 0; i <= parts.length; i++) {
        const parens = sorted.filter(p => p.pos === i);
        parens.forEach(p => expr += p.type === 'open' ? '(' : ')');
        if (i < parts.length) expr += parts[i];
      }
      
      try {
        const sanitized = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\^/g, '**');
        // eslint-disable-next-line no-new-func
        const result = Function('"use strict"; return (' + sanitized + ')')();
        
        if (Math.abs(result - p.target) < 0.001) {
          feedbackCorrect(fb, `✅ ${p.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderPuzzle(); }, 1800);
        } else {
          feedbackWrong(fb, `${L.equals || 'That equals'} ${result}. ${L.target || 'Target'}: ${p.target}`);
        }
      } catch (e) {
        feedbackWrong(fb, L.invalidExpression || 'Invalid parentheses placement!');
      }
    });
  }
  renderPuzzle();
}

// ---------- GAME 13: Spot the Error ----------
// NEW: Find where a solution went wrong
function renderGame13(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.problems.length;
  
  function renderProblem() {
    onProgress(qi, total);
    const p = gd.problems[qi];
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(p.original)}</div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin:16px 0;font-size:1.1rem">${L.findTheError || 'Find the FIRST mistake in this solution:'}</p>
          <div class="error-problem">
            ${p.steps.map((step, i) => `
              <div class="error-step" data-step="${i}">
                <div class="error-step-num">${i + 1}</div>
                <div class="error-step-content">${colorExpr(step)}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb13"></div>
      </div>`;
    
    container.querySelectorAll('.error-step').forEach(step => {
      step.addEventListener('click', () => {
        const fb = container.querySelector('#fb13');
        const stepIdx = parseInt(step.dataset.step);
        
        container.querySelectorAll('.error-step').forEach(s => s.style.pointerEvents = 'none');
        
        if (stepIdx === p.errorStep) {
          step.classList.add('selected-correct');
          feedbackCorrect(fb, `✅ ${p.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderProblem(); }, 2000);
        } else {
          step.classList.add('selected-wrong');
          feedbackWrong(fb, `❌ ${L.notTheError || 'That step is correct!'}`);
          setTimeout(() => { 
            container.querySelectorAll('.error-step').forEach(s => {
              s.style.pointerEvents = '';
              s.classList.remove('selected-correct', 'selected-wrong');
            });
            fb.className = 'feedback-zone';
            fb.textContent = '';
          }, 1600);
        }
      });
    });
  }
  renderProblem();
}

// ---------- GAME 14: Timed Challenge ----------
// NEW: Speed-based practice with timer
function renderGame14(container, L, gd, onWin, onProgress) {
  let qi = 0, correct = 0, timeLeft = 60;
  const total = gd.questions.length;
  let timerInterval;
  
  function startTimer() {
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimer();
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        endGame();
      }
    }, 1000);
  }
  
  function updateTimer() {
    const timerFill = container.querySelector('#timer-fill');
    const timerText = container.querySelector('#timer-text');
    if (timerFill) {
      const pct = (timeLeft / 60) * 100;
      timerFill.style.width = `${pct}%`;
      if (timeLeft <= 10) timerFill.classList.add('warning');
    }
    if (timerText) timerText.textContent = `${timeLeft}s`;
  }
  
  function endGame() {
    container.innerHTML = `
      <div class="game-box score-screen">
        <div class="big-star">${correct >= 5 ? '⭐' : '🎯'}</div>
        <h2>${correct >= 5 ? (L.greatJob || 'Great Job!') : (L.keepPracticing || 'Keep Practicing!')}</h2>
        <p>${L.youAnswered || 'You answered'} ${correct} ${L.outOf || 'out of'} ${total} ${L.correctly || 'correctly'}</p>
        <div class="flex-center" style="margin-top:24px">
          <button class="btn btn-primary" id="finish-timed">${L.finish || 'Finish'}</button>
        </div>
      </div>`;
    
    container.querySelector('#finish-timed').addEventListener('click', () => {
      if (correct >= 4) onWin();
      else renderQ();
    });
  }
  
  function renderQ() {
    if (qi === 0) startTimer();
    onProgress(qi, total);
    const q = gd.questions[qi];
    const shuffledChoices = shuffleArray(q.choices);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="timer-display"><span id="timer-text">${timeLeft}s</span> ⏱️</div>
          <div class="timer-bar">
            <div class="timer-fill" id="timer-fill"></div>
          </div>
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr">${colorExpr(q.expr)}</div>
          <p style="text-align:center;color:var(--text-muted);margin:12px 0;font-size:1.3rem;font-family:var(--font-head)">= ?</p>
          <div class="options-grid">
            ${shuffledChoices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb14"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (Number(btn.dataset.val) === q.ans) correct++;
        qi++;
        if (qi >= total || timeLeft <= 0) endGame();
        else renderQ();
      });
    });
  }
  
  renderQ();
}

// ---------- GAME 15: Nested Parentheses ----------
// NEW: Multi-level parentheses practice
function renderGame15(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.problems.length;
  
  function renderProblem() {
    onProgress(qi, total);
    const p = gd.problems[qi];
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div style="background:rgba(167,139,250,0.1);border:2px solid rgba(167,139,250,0.3);border-radius:var(--radius);padding:16px;margin-bottom:20px">
            <p style="text-align:center;font-weight:800;color:#a78bfa;font-size:1rem">💡 ${L.nestedRule || 'Start with the INNERMOST parentheses!'}</p>
          </div>
          <div class="expr" style="font-size:1.8rem">${colorExpr(p.expr)}</div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin:16px 0;font-size:1.1rem">${L.whatInnermost || 'What is the innermost parentheses?'}</p>
          <div class="options-grid">
            ${p.choices.map(c => `<button class="option-btn" style="font-size:1.1rem">${colorExpr(c)}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb15"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb15');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (idx === p.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${p.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderProblem(); }, 1800);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${L.lookDeeper || 'Look for the most nested parentheses!'}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1600);
        }
      });
    });
  }
  renderProblem();
}

// ---------- GAME 16: Operation Match ----------
// NEW: Match operation types to expressions
function renderGame16(container, L, gd, onWin, onProgress) {
  let qi = 0, score = 0;
  const total = gd.rounds.length;
  
  function renderRound() {
    onProgress(qi, total);
    const r = gd.rounds[qi];
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div class="expr" style="margin-bottom:24px">${colorExpr(r.expr)}</div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin-bottom:20px;font-size:1.1rem">${r.question}</p>
          <div class="compare-grid" style="max-width:500px">
            ${r.options.map((opt, i) => `
              <div class="compare-card" data-opt="${i}">
                <div style="font-family:var(--font-head);font-size:1.3rem;margin-bottom:8px">${opt.label}</div>
                <div style="color:var(--text-muted);font-size:0.9rem">${opt.desc}</div>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb16"></div>
      </div>`;
    
    container.querySelectorAll('.compare-card').forEach(card => {
      card.addEventListener('click', () => {
        const fb = container.querySelector('#fb16');
        const optIdx = parseInt(card.dataset.opt);
        container.querySelectorAll('.compare-card').forEach(c => c.style.pointerEvents = 'none');
        
        if (optIdx === r.correct) {
          card.classList.add('selected-right');
          feedbackCorrect(fb, `✅ ${r.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderRound(); }, 1800);
        } else {
          card.classList.add('selected-wrong');
          feedbackWrong(fb, `❌ ${r.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.compare-card').forEach(c => { 
              c.style.pointerEvents = ''; 
              c.classList.remove('selected-right', 'selected-wrong'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 1600);
        }
      });
    });
  }
  renderRound();
}

// ---------- GAME 17: Word Problem Wizard ----------
// NEW: Translate word problems to expressions
function renderGame17(container, L, gd, onWin, onProgress) {
  let qi = 0;
  const total = gd.problems.length;
  
  function renderProblem() {
    onProgress(qi, total);
    const p = gd.problems[qi];
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          <div style="background:var(--bg3);border-radius:var(--radius);padding:24px;margin-bottom:24px">
            <p style="font-size:1.15rem;line-height:1.7;color:var(--text-bright)">${p.story}</p>
          </div>
          <p style="text-align:center;font-weight:800;color:var(--text-muted);margin-bottom:20px;font-size:1.1rem">${L.whichExpression || 'Which expression solves this?'}</p>
          <div class="options-grid">
            ${p.choices.map((c, i) => `<button class="option-btn" style="font-size:1.1rem;padding:20px 16px" data-i="${i}">${colorExpr(c)}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb17"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb17');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (parseInt(btn.dataset.i) === p.ans) {
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${p.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderProblem(); }, 2000);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${p.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 2000);
        }
      });
    });
  }
  renderProblem();
}

// ---------- GAME 18: Final Challenge ----------
// NEW: Comprehensive mixed practice
function renderGame18(container, L, gd, onWin, onProgress) {
  let qi = 0, correct = 0;
  const total = gd.questions.length;
  
  function renderQ() {
    onProgress(qi, total);
    const q = gd.questions[qi];
    const shuffledChoices = shuffleArray(q.choices);
    
    container.innerHTML = `
      <div class="game-box">
        <div class="game-header">
          <span class="game-emoji">${gd.emoji}</span>
          <h2>${gd.title}</h2>
          <p>${gd.desc}</p>
        </div>
        <div class="game-zone">
          <div class="game-progress">${makeDots(total, qi)}</div>
          ${q.hint ? `<div style="text-align:center;margin-bottom:16px"><span style="background:rgba(245,158,11,0.15);border:1px solid var(--accent3);border-radius:50px;padding:10px 20px;font-size:0.9rem;color:var(--accent3)">💡 ${q.hint}</span></div>` : ''}
          <div class="expr" style="font-size:2rem">${colorExpr(q.expr)}</div>
          <p style="text-align:center;color:var(--text-muted);margin:16px 0;font-size:1.3rem;font-family:var(--font-head)">= ?</p>
          <div class="options-grid">
            ${shuffledChoices.map(c => `<button class="option-btn" data-val="${c}">${c}</button>`).join('')}
          </div>
        </div>
        <div class="feedback-zone" id="fb18"></div>
      </div>`;
    
    container.querySelectorAll('.option-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const fb = container.querySelector('#fb18');
        container.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
        
        if (Number(btn.dataset.val) === q.ans) {
          correct++;
          btn.classList.add('correct-ans');
          feedbackCorrect(fb, `✅ ${q.explain}`);
          setTimeout(() => { qi++; qi >= total ? onWin() : renderQ(); }, 1600);
        } else {
          btn.classList.add('wrong-ans');
          feedbackWrong(fb, `❌ ${q.explain}`);
          setTimeout(() => { 
            container.querySelectorAll('.option-btn').forEach(b => { 
              b.disabled = false; 
              b.classList.remove('wrong-ans', 'correct-ans'); 
            }); 
            fb.className = 'feedback-zone'; 
            fb.textContent = ''; 
          }, 2000);
        }
      });
    });
  }
  renderQ();
}

// ---------- GAME DISPATCHER ----------
const GAME_RENDERERS = [
  renderGame1,   // Math Traffic System
  renderGame2,   // Cover Trick
  renderGame3,   // Color Code It!
  renderGame4,   // Why the Rule Exists
  renderGame5,   // Find the First Op!
  renderGame6,   // Step Ladder
  renderGame7,   // Same Level Rule
  renderGame8,   // Candy Groups
  renderGame9,   // Quick Practice!
  renderGame10,  // Memory Match
  renderGame11,  // Equation Builder (NEW)
  renderGame12,  // Parentheses Master (NEW)
  renderGame13,  // Spot the Error (NEW)
  renderGame14,  // Timed Challenge (NEW)
  renderGame15,  // Nested Parentheses (NEW)
  renderGame16,  // Operation Match (NEW)
  renderGame17,  // Word Problem Wizard (NEW)
  renderGame18,  // Final Challenge (NEW)
];
