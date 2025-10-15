// --------- JS : logique et animations avancées ---------

    // 1) Effet machine à écrire (JS) – une animation difficile à reproduire fidèlement en CSS
    const typeTarget = document.getElementById('typewriter');
    const btnType = document.getElementById('btnType');
    const btnResetType = document.getElementById('btnResetType');
    const message = "Un programme = une suite d’instructions + des données. Les trois couches (HTML, CSS, JS) travaillent ensemble.";

    let typerTimer = null;
    function typewrite(text, speed = 28) {
      clearInterval(typerTimer);
      typeTarget.textContent = '';
      let i = 0;
      typerTimer = setInterval(() => {
        typeTarget.textContent += text[i++] || '';
        if (i > text.length) clearInterval(typerTimer);
      }, speed);
    }

    btnType.addEventListener('click', () => typewrite(message));
    btnResetType.addEventListener('click', () => {
      clearInterval(typerTimer);
      typeTarget.textContent = '';
    });

    // 2) Données : une liste d’astuces (tableau d’objets)
    const TIP_DATA = [
      { title: 'Lis ton programme comme une recette', body: "Étape par étape, de haut en bas. Chaque instruction compte, sinon le ‘gâteau’ rate." },
      { title: 'Utilise des boucles', body: "Quand tu répètes la même action, une boucle rend le code plus court et plus clair." },
      { title: 'Teste petit et souvent', body: "Exécute ton programme après quelques changements pour repérer les erreurs tôt." },
      { title: 'Décompose le problème', body: "Découpe une grande tâche en sous-étapes simples : avancer, tourner, vérifier, recommencer." },
      { title: 'Commente ton code', body: "Laisse-toi des notes pour toi-même et pour les autres (ex: // explique l’intention)." },
      { title: 'N’aie pas peur de te tromper', body: "Les bugs sont normaux. Observe le résultat, corrige, recommence : c’est le cycle d’apprentissage." },
    ];

    // État d’affichage
    let remaining = [...TIP_DATA.keys()]; // indices non vus
    let shown = []; // indices déjà vus

    // éléments UI
    const tipTitle = document.getElementById('tipTitle');
    const tipBody  = document.getElementById('tipBody');
    const btnNewTip = document.getElementById('btnNewTip');
    const btnRevealAll = document.getElementById('btnRevealAll');
    const tipList = document.getElementById('tipList');
    const listCard = document.getElementById('listCard');
    const counter = document.getElementById('counter');
    const progressBar = document.getElementById('progressBar');

    function updateCounter() {
      counter.textContent = `${shown.length} / ${TIP_DATA.length}`;
      animateProgressTo((shown.length / TIP_DATA.length) * 100);
    }

    // Progression animée avec requestAnimationFrame (JS) plutôt que CSS
    let currentProgress = 0; // %
    function animateProgressTo(target) {
      target = Math.max(0, Math.min(100, target));
      const step = () => {
        const delta = target - currentProgress;
        if (Math.abs(delta) < 0.5) { currentProgress = target; progressBar.style.width = `${currentProgress}%`; return; }
        currentProgress += delta * 0.14; // easing
        progressBar.style.width = `${currentProgress.toFixed(2)}%`;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }

    function drawTip(idx) {
      const t = TIP_DATA[idx];
      tipTitle.textContent = t.title;
      tipBody.textContent = t.body;
      document.getElementById('tipArea').classList.remove('fade-in');
      void tipBody.offsetWidth; // reflow pour relancer l’animation CSS
      document.getElementById('tipArea').classList.add('fade-in');
    }

    function pickRandomRemaining() {
      if (remaining.length === 0) return null;
      const i = Math.floor(Math.random() * remaining.length);
      const idx = remaining[i];
      remaining.splice(i, 1); // retire cet index du tableau remaining
      shown.push(idx);
      return idx;
    }

    btnNewTip.addEventListener('click', () => {
      const idx = pickRandomRemaining();
      if (idx === null) {
        drawTip(shown.at(-1));
        launchConfetti(); // JS animé quand tout est vu
        btnNewTip.disabled = true;
        btnNewTip.textContent = 'Toutes lues ! 🎉';
      } else {
        drawTip(idx);
      }
      updateCounter();
    });

    // Liste complète
    btnRevealAll.addEventListener('click', () => {
      listCard.hidden = !listCard.hidden;
      if (!listCard.hidden) {
        tipList.innerHTML = '';
        TIP_DATA.forEach(t => {
          const li = document.createElement('li');
          li.innerHTML = `<strong>${t.title}</strong> — ${t.body}`;
          tipList.appendChild(li);
        });
      }
    });

    // Initialiser compteur
    updateCounter();

    // 3) FAQ accordéon : animation JS de hauteur (slide) avec calcul de scrollHeight
    document.querySelectorAll('.faq-item').forEach(item => {
      const q = item.querySelector('.faq-q');
      const a = item.querySelector('.faq-a');
      q.addEventListener('click', () => {
        const expanded = q.getAttribute('aria-expanded') === 'true';
        q.setAttribute('aria-expanded', String(!expanded));
        if (expanded) {
          a.style.height = a.scrollHeight + 'px'; // fixer la hauteur actuelle
          requestAnimationFrame(() => {
            a.style.height = '0px';
            a.classList.remove('open');
          });
        } else {
          a.style.height = 'auto';
          const h = a.scrollHeight; // mesurer
          a.style.height = '0px';
          requestAnimationFrame(() => {
            a.style.height = h + 'px';
            a.classList.add('open');
          });
        }
      });
    });

    // 4) Confettis en Canvas – petite animation pure JS (programmation d’images frame par frame)
    const canvas = document.getElementById('confetti');
    const ctx = canvas.getContext('2d');
    let particles = [];
    let confettiRunning = false;

    function resize() {
      canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize); resize();

    function createParticles(count = 120) {
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: -20,
        vx: (Math.random() - 0.5) * 3,
        vy: Math.random() * 2 + 2,
        r: Math.random() * 6 + 4,
        life: Math.random() * 120 + 60,
        color: `hsl(${Math.floor(Math.random()*360)}, 80%, 60%)`
      }));
    }

    function tick() {
      if (!confettiRunning) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.life -= 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = p.color; ctx.fill();
      });
      particles = particles.filter(p => p.life > 0 && p.y < canvas.height + 20);
      if (particles.length === 0) { confettiRunning = false; return; }
      requestAnimationFrame(tick);
    }

    function launchConfetti() {
      createParticles(160); confettiRunning = true; tick();
      setTimeout(() => { confettiRunning = false; }, 2000);
    }