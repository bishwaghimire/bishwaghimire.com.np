'use strict';

/* ================================================================
   UTILITY
================================================================ */
const $id = id => document.getElementById(id);


/* ================================================================
   DARK MODE
================================================================ */
const darkBtn     = $id('darkModeToggle');
const toggleIcon  = darkBtn.querySelector('.toggle-icon');
const toggleLabel = darkBtn.querySelector('.toggle-label');

function applyDark(on) {
  document.body.classList.toggle('dark-mode', on);
  toggleIcon.textContent  = on ? '☀️' : '🌙';
  toggleLabel.textContent = on ? 'Light' : 'Dark';
  darkBtn.setAttribute('aria-pressed', on);
  localStorage.setItem('darkMode', on ? '1' : '0');
}

applyDark(localStorage.getItem('darkMode') !== '0');

darkBtn.addEventListener('click', () =>
  applyDark(!document.body.classList.contains('dark-mode'))
);


/* ================================================================
   HAMBURGER MENU
================================================================ */
const hamburger  = $id('hamburger');
const mobileMenu = $id('mobileMenu');

function openMenu(state) {
  hamburger.classList.toggle('open', state);
  mobileMenu.classList.toggle('open', state);
  hamburger.setAttribute('aria-expanded', String(state));
  mobileMenu.setAttribute('aria-hidden',  String(!state));
}

hamburger.addEventListener('click', e => {
  e.stopPropagation();
  openMenu(!hamburger.classList.contains('open'));
});

document.querySelectorAll('.mobile-link').forEach(link =>
  link.addEventListener('click', () => openMenu(false))
);

document.addEventListener('click', e => {
  if (!e.target.closest('header')) openMenu(false);
});


/* ================================================================
   SMOOTH SCROLL
================================================================ */
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const headerHeight = document.querySelector('header').offsetHeight;
      const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
    }
  });
});


/* ================================================================
   UNIFIED ESCAPE KEY HANDLER
================================================================ */
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (hamburger.classList.contains('open'))        openMenu(false);
    if (chatbot?.classList.contains('chat-visible'))  closeChatFn();
    if (resumeModal?.style.display === 'flex')        closeResumeFn();
  }
});


/* ================================================================
   SCROLL TO TOP
================================================================ */
const scrollBtn = $id('scrollTopBtn');

window.addEventListener('scroll', () => {
  scrollBtn.style.display = window.scrollY > 300 ? 'flex' : 'none';
});


/* ================================================================
   RESUME MODAL
================================================================ */
const resumeViewBtn        = $id('resumeViewBtn');
const resumeModal          = $id('resumeModal');
const closeResumeBtn       = $id('closeResumeModal');
const closeResumeBtnMobile = $id('closeResumeModalMobile');
const resumeFrame          = $id('resumeFrame');
const resumeMobileFallback = $id('resumeMobileFallback');
const resumeDesktopHeader  = $id('resumeDesktopHeader');
const RESUME_PATH          = 'assets/Bishwa-Prasad-Ghimire-resume.pdf';

fetch(RESUME_PATH, { method: 'HEAD' })
  .then(res => {
    if (!res.ok) {
      resumeViewBtn.disabled = true;
      resumeViewBtn.title = 'Resume not available yet';
    }
  })
  .catch(() => {
    resumeViewBtn.disabled = true;
    resumeViewBtn.title = 'Resume not available yet';
  });

resumeViewBtn.addEventListener('click', () => {
  if (resumeViewBtn.disabled) return;

  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

  if (isMobile) {
    resumeDesktopHeader.style.display = 'none';
    resumeFrame.style.display = 'none';
    resumeMobileFallback.style.display = 'flex';

    if (typeof pdfjsLib !== 'undefined') {
      renderResumePDF();
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        renderResumePDF();
      };
      document.head.appendChild(script);
    }
  } else {
    resumeDesktopHeader.style.display = 'flex';
    resumeFrame.src = RESUME_PATH + '#toolbar=0&zoom=80';
    resumeFrame.style.display = 'block';
    resumeMobileFallback.style.display = 'none';
  }

  resumeModal.style.display = 'flex';
  document.body.classList.add('modal-open');
});

function closeResumeFn() {
  resumeModal.style.display = 'none';
  resumeFrame.src = '';
  document.body.classList.remove('modal-open');
}

closeResumeBtn.addEventListener('click', closeResumeFn);
closeResumeBtnMobile.addEventListener('click', closeResumeFn);
resumeModal.addEventListener('click', e => {
  if (e.target === resumeModal) closeResumeFn();
});

  function loadPdfJs(callback) {
  if (typeof pdfjsLib !== 'undefined') return callback();
  const script = document.createElement('script');
  script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  script.onload = () => {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    callback();
  };
  document.head.appendChild(script);
}
function renderResumePDF() {
  const canvas = $id('resumeCanvas');
  if (!canvas || canvas.dataset.rendered === '1') return;

  pdfjsLib.getDocument(RESUME_PATH).promise.then(pdf => {
    pdf.getPage(1).then(page => {
      const viewport = page.getViewport({ scale: 2.5 });
      canvas.width  = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width  = '100%';
      canvas.style.height = 'auto';
      page.render({ canvasContext: canvas.getContext('2d'), viewport });
      canvas.dataset.rendered = '1';
    });
  });
}

// Call this whenever you need to render:
// loadPdfJs(renderResumePDF);

/* ================================================================
   PROJECTS
================================================================ */
const projectList   = $id('projectList');


fetch('assets/projects.json')
  .then(res => res.json())
  .then(data => renderProjects(data))
  .catch(err => {
    console.error('Failed to load projects:', err);
    projectList.innerHTML =
      '<p style="text-align:center;opacity:0.7;">Could not load projects. Please try again later.</p>';
  });

function renderProjects(projects) {
  projectList.innerHTML = '';
  showMoreProjects(projects.filter(p => !p.featured));

  const add = (parent, tag, text, className) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    parent.append(el);
    return el;
  };

  projects.filter(p => p.featured).forEach(project => {
    const item = add(projectList, 'article', '', project.image ? 'project-item has-image' : 'project-item');
    if (project.image) {
      const img = add(item, 'img');
      img.src = project.image;
      img.alt = project.title;
      img.loading = 'lazy';
    }
    const body = add(item, 'div');
    add(body, 'h3', project.title);
    add(body, 'p', project.description);
    add(body, 'p', project.tech, 'project-tech');
    [['github', 'View code on GitHub'], ['demo', 'Live demo']].forEach(([key, label]) => {
      if (!project[key]) return;
      const link = add(body, 'a', label);
      link.href = project[key];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', label + ': ' + project.title);
      link.addEventListener('click', () => gtagEvent('project_' + key + '_click', { project_name: project.title }));
    });
  });
}

function showMoreProjects(projects) {
  const box = $id('moreProjects');
  box.innerHTML = '<h3>More projects</h3><ul></ul>';
  projects.forEach(project => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = project.title;
    link.href = project.github || project.demo;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link, ' (' + project.tech + ')');
    box.querySelector('ul').append(item);
  });
}

/* ================================================================
   ACTIVE NAV ON SCROLL
================================================================ */
const sections = document.querySelectorAll('section[id], .contact-section[id]');
const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu ul li a');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${entry.target.id}`) {
          link.classList.add('active');
        }
      });
    }
  });
}, { rootMargin: '-40% 0px -50% 0px' });

sections.forEach(section => observer.observe(section));


/* ================================================================
   TYPEWRITER
================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  const texts = [
    'AI & Machine Learning Developer',
    'Deep Learning Engineer',
    'CSIT Student at Tribhuvan University'
  ];

  let i = 0, j = 0, isDeleting = false;
  const typingSpeed = 120, deletingSpeed = 60, pauseTime = 2500;

  function type() {
    const element = document.getElementById('typed-role');
    const current = texts[i];
    element.textContent = current.substring(0, j);

    if (!isDeleting) {
      j++;
      if (j > current.length) { isDeleting = true; setTimeout(type, pauseTime); return; }
    } else {
      j--;
      if (j === 0) { isDeleting = false; i = (i + 1) % texts.length; }
    }

    setTimeout(type, isDeleting ? deletingSpeed : typingSpeed);
  }

  setTimeout(type, 800);
});


/* ================================================================
   CHATBOT
================================================================ */
const chatToggle = $id('chat-toggle');
const chatbot    = $id('chatbot');
const closeChat  = $id('close-chat');
const chatBody   = $id('chat-body');
const userInput  = $id('user-input');
const sendBtn    = $id('send-btn');

let sessionGreeted = false;

/* ── Profile data ─────────────────────────────────────────────── */
const PROFILE = {
  name:       'Bishwa Ghimire',
  role:       'AI & Machine Learning Developer',
  university: 'Tribhuvan University (Butwal Multiple Campus)',
  degree:     'BSc. CSIT',
  location:   'Butwal, Nepal',
  email:      'contact@bishwaghimire.com.np',
  phone:      '+977 9746380827',
  timezone:   'GMT+5:45 (Nepal Standard Time)',
  github:     'https://github.com/bishwaghimire',
  linkedin:   'https://www.linkedin.com/in/bishwaghimire',
  skills: {
    ml:   ['Scikit-Learn', 'Model Evaluation', 'Feature Engineering', 'Data Preprocessing'],
    dl:   ['PyTorch', 'CNNs', 'Neural Network Training', 'Optimization'],
    prog: ['Python', 'JavaScript'],
    data: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'OpenCV'],
    web:  ['HTML', 'CSS', 'JavaScript', 'Node.js'],
    tools:['Git']
  },
  projects: [
    {
      name:   'Nepali Handwritten Character Recognition (CNN)',
      tech:   'Python, PyTorch, NumPy, Matplotlib',
      desc:   'Deep learning research project recognizing 59 classes of Nepali handwritten characters using CNNs with character-wise accuracy analysis (~98.92% accuracy).',
      github: 'https://github.com/bishwaghimire/nepali-handwritten-character-recognition-CNNs'
    },
    {
      name:   'Titanic Survival Prediction',
      tech:   'Python, Pandas, Scikit-Learn, Matplotlib',
      desc:   'Supervised ML classification model on the Titanic dataset with EDA, feature engineering, and model evaluation.',
      github: 'https://github.com/bishwaghimire/titanic-survival-prediction'
    },
    {
      name:   'Fake News Detection using NLP',
      tech:   'Python, NLP, Scikit-Learn, TF-IDF',
      desc:   'Text classification system using TF-IDF vectorization and Logistic Regression to detect fake news.',
      github: 'https://github.com/bishwaghimire/fake-news-detection'
    },
    {
      name:   'Iris Species Classification',
      tech:   'Python, Scikit-Learn, Pandas',
      desc:   'Classical ML model predicting Iris species from numerical features with visualization and accuracy evaluation.',
      github: 'https://github.com/bishwaghimire/iris-classifier'
    },
    {
      name:   'Mini OTT Streaming Platform (Frontend)',
      tech:   'HTML, CSS, JavaScript',
      desc:   'Responsive OTT-style streaming UI with dynamic movie cards, overlays, and trailer previews.',
      github: 'https://github.com/bishwaghimire/mini-ott-platform'
    },
    { name: 'DocQA (RAG chatbot)', tech: 'Python, LangChain, FAISS, Llama 3, FastAPI', desc: '', github: 'https://github.com/bishwaghimire' },
    { name: 'SafeVision-AI', tech: 'Python, YOLO', desc: '', github: 'https://github.com/bishwaghimire' },
    { name: 'Face Recognition Attendance System', tech: 'Python, OpenCV, dlib', desc: '', github: 'https://github.com/bishwaghimire' },
  ],
  experience: [
    {
      year:  '2024 – Present',
      title: 'BSc. CSIT',
      org:   'Butwal Multiple Campus – Tribhuvan University',
      desc:  'Pursuing Computer Science with focus on AI, ML, and Data Science.'
    },
    {
      year:  '2025',
      title: 'Nepali Handwritten Character Recognition Research',
      org:   'Research Project',
      desc:  'Developed a CNN model for recognizing Nepali handwritten characters with character-wise accuracy analysis.'
    },
    {
      year:  '2025',
      title: 'ML & Deep Learning Projects',
      org:   'Personal Research & Implementation',
      desc:  'Designed and implemented ML models using Scikit-Learn and deep learning models using PyTorch.'
    },
    {
      year:  '2024',
      title: 'Web Development Workshop',
      org:   'Synthbit Technologies',
      desc:  'Completed frontend web development workshop covering HTML, CSS, JavaScript, and responsive design.'
    }
  ],
  achievements: [
    'CNN-based Nepali Handwritten Character Recognition (~98.92% accuracy)',
    'Nepali Text Sentiment Analysis project',
    'Web Development Workshop — Synthbit Technologies (2024)',
    'Published Android apps under Bishwa Studio on Google Play Store',
    'Active contributor to Nepali-language AI research'
  ],
  apps: ['Heart Touching Quotes', 'NepaliSayari', 'Captions', 'FlirtFusion']
};

/* ── Conversation topics ──────────────────────────────────────── */
const topics = [
  { id: 'greet', match: /\b(hi|hello|hey|namaste|yo)\b/,
    say: ['Hey! What would you like to know about Bishwa?', 'Hello! Are you curious about his projects, research or skills?'] },
  { id: 'human', match: /\b(are you|you're) (a )?(real|human|bot|ai)\b/,
    say: ['No, I’m a small automated helper with prepared answers. For a real reply, email Bishwa at ' + PROFILE.email + '.'] },
  { id: 'who', match: /\b(who|about (him|bishwa)|introduce)\b/,
    say: ['Bishwa is a BSc CSIT student in Butwal who builds machine learning projects, mostly in computer vision and Nepali text.'],
    more: 'He studies at Tribhuvan University and is looking for internships and research work.' },
  { id: 'projects', match: /\b(projects?|built|build|portfolio|work)\b/,
    say: ['The ones to look at first are DocQA, which answers questions from research papers, and his Nepali handwriting recognizer. Want to hear about either?'],
    more: 'He has also worked on SafeVision-AI, face recognition attendance and fake news detection. The Projects section has them all.' },
  { id: 'docqa', match: /\b(docqa|rag|llm|langchain|chatbot project)\b/,
    say: ['DocQA is a chatbot that answers questions from PDF research papers, using LangChain, FAISS and Llama 3. It’s still in progress.'],
    more: 'So far 20 papers are split into 1,987 chunks. He’s testing chunking and reranking to get better retrieval.' },
  { id: 'ocr', match: /\b(nepali|ocr|handwrit\w*|devanagari|cnn|character)\b/,
    say: ['He built a CNN in PyTorch that reads handwritten Nepali characters, with about 98.92% accuracy.'],
    more: 'The code is here: ' + PROFILE.projects[0].github },
  { id: 'research', match: /\b(research|paper|transformer|interests?)\b/,
    say: ['Right now he’s working on reading whole handwritten Nepali words, where joined characters are the tricky part.'],
    more: 'The design is a shifted-window Transformer encoder with a byte-level decoder. He’s also interested in reinforcement learning and robotics.' },
  { id: 'skills', match: /\b(skills?|stack|tools?|python|pytorch|languages?|know)\b/,
    say: ['Mostly Python. He uses PyTorch and scikit-learn for models, OpenCV for vision, and LangChain with FAISS for retrieval.'],
    more: 'He also writes JavaScript, HTML and CSS, and uses Git.' },
  { id: 'study', match: /\b(education|study|studies|university|college|degree|csit)\b/,
    say: ['He’s doing a BSc CSIT at Tribhuvan University, Butwal Multiple Campus, since 2024.'] },
  { id: 'hire', match: /\b(hire|hiring|intern\w*|available|job|freelance|collaborat\w*)\b/,
    say: ['Yes, he’s open to AI/ML internships, research collaboration and freelance work. The best way to start is an email to ' + PROFILE.email + '.'] },
  { id: 'contact', match: /\b(contact|email|phone|reach|call)\b/,
    say: ['You can email ' + PROFILE.email + ' or call ' + PROFILE.phone + '.'] },
  { id: 'links', match: /\b(github|linkedin|links?|code)\b/,
    say: ['GitHub: ' + PROFILE.github + '\nLinkedIn: ' + PROFILE.linkedin] },
  { id: 'resume', match: /\b(resume|cv)\b/,
    say: ['Use the View Resume button at the top of the page.'] },
  { id: 'thanks', match: /\b(thanks?|thank you|bye|cool|great|nice)\b/,
    say: ['You’re welcome!', 'Glad to help. Ask me anything else.'] }
];

/* ================================================================
   CHATBOT LOGIC
================================================================ */
chatToggle.addEventListener('click', openChatFn);
chatToggle.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openChatFn();
  }
});
closeChat.addEventListener('click', closeChatFn);
sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

function sendMessage() {
  const msg = userInput.value.trim();
  if (!msg) return;
  gtagEvent('chatbot_message_sent', { message_length: msg.length });
  addMessage('user', msg);
  userInput.value = '';
  respondTo(msg);
}

function getCurrentTime() {
  const now  = new Date();
  let h      = now.getHours();
  const m    = String(now.getMinutes()).padStart(2, '0');
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${m} ${ampm}`;
}

let chatOpenTime = null;

function openChatFn() {
  chatbot.classList.add('chat-visible');
  chatToggle.classList.add('chat-is-open');
  chatToggle.setAttribute('aria-expanded', 'true');
  document.body.classList.add('chat-open');

  chatOpenTime = Date.now();

  if (!sessionGreeted) {
    sessionGreeted = true;
    showTyping();
    setTimeout(() => {
      removeTyping();
      addMessage('bot', "Hi, I'm Bishwa Bot. What would you like to know about Bishwa's work?");
      addQuickReplies(['Projects', 'Skills', 'Research', 'Contact']);
    }, 700);
  }
  userInput.focus();
}

function closeChatFn() {

  // ADD THIS at the top
  if (chatOpenTime) {
    const seconds = Math.round((Date.now() - chatOpenTime) / 1000);
    gtagEvent('chatbot_session', { seconds_spent: seconds, label: seconds + 's on chatbot' });
    chatOpenTime = null;
  }

  chatbot.classList.remove('chat-visible');
  chatToggle.classList.remove('chat-is-open');
  chatToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('chat-open');
}

function addMessage(sender, text) {
  const wrapper = document.createElement('div');
  wrapper.className = `chat-message ${sender}`;

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';

  text.split('\n').forEach((line, i, arr) => {
    bubble.appendChild(document.createTextNode(line));
    if (i < arr.length - 1) bubble.appendChild(document.createElement('br'));
  });

  const time = document.createElement('span');
  time.className   = 'chat-time';
  time.textContent = getCurrentTime();

  wrapper.appendChild(bubble);
  wrapper.appendChild(time);
  chatBody.appendChild(wrapper);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function addQuickReplies(options) {
  const existing = chatBody.querySelector('.chat-quick-replies');
  if (existing) existing.remove();

  const row = document.createElement('div');
  row.className = 'chat-quick-replies';

  options.forEach(opt => {
    const btn = document.createElement('button');
    btn.className   = 'chat-chip';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      row.remove();
      addMessage('user', opt);
      respondTo(opt);
    });
    row.appendChild(btn);
  });

  chatBody.appendChild(row);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function showTyping() {
  const wrapper = document.createElement('div');
  wrapper.className = 'chat-message bot typing';
  wrapper.id        = 'typing-indicator';

  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble';

  for (let i = 0; i < 3; i++) {
    const dot = document.createElement('span');
    dot.className = 'typing-dot';
    bubble.appendChild(dot);
  }

  wrapper.appendChild(bubble);
  chatBody.appendChild(wrapper);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function removeTyping() {
  const el = $id('typing-indicator');
  if (el) el.remove();
}

let lastTopic = null;
let replyTimer = null;

function findReply(input) {
  const message = input.toLowerCase().trim().replace(/[.!?]+$/, '');
  const pick = id => {
    lastTopic = topics.find(t => t.id === id);
    return { text: lastTopic.say[0] };
  };
  const menu = ['Projects', 'Research', 'Contact'];

  if (/^(no|nope|nah|not now|no thanks)$/.test(message)) {
    lastTopic = null;
    return { text: 'No problem. Anything else you’d like to know?', chips: menu };
  }

  // Answers to "Want to hear about either?"
  if (lastTopic?.id === 'projects') {
    if (/\b(first|1st)\b/.test(message)) return pick('docqa');
    if (/\b(second|2nd)\b/.test(message)) return pick('ocr');
  }

  if (/^(ok|okay|k|yes|yeah|yep|sure|go on|more|tell me|tell me more|both|either|link|details)( please)?$/.test(message)) {
    if (lastTopic?.id === 'projects') {
      return { ...pick('docqa'), chips: ['Tell me more', 'Nepali OCR'] };
    }
    if (lastTopic?.more) {
      const text = lastTopic.more;
      lastTopic = null;
      return { text };
    }
    return { text: 'Sure. What would you like to know about?', chips: menu };
  }

  // A specific topic wins over a general one such as "projects"
  const found = topics.filter(t => t.match.test(message));
  const topic = found.find(t => !['greet', 'thanks', 'projects', 'who', 'skills'].includes(t.id))
    || found.find(t => !['greet', 'thanks'].includes(t.id)) || found[0];
  if (!topic) {
    return { text: 'I’m not sure about that one. You can ask about his projects, research, skills or contact details.', chips: menu };
  }
  lastTopic = topic;
  return { text: topic.say[Math.floor(Math.random() * topic.say.length)] };
}

function respondTo(input) {
  const reply = findReply(input);
  clearTimeout(replyTimer);
  removeTyping();
  chatBody.querySelector('.chat-quick-replies')?.remove();
  showTyping();
  // Longer answers take a little longer to "type"
  replyTimer = setTimeout(() => {
    removeTyping();
    addMessage('bot', reply.text);
    if (reply.chips) addQuickReplies(reply.chips);
  }, Math.min(400 + reply.text.length * 7, 1600));
}

/* ================================================================
   VOICE INPUT — add this block right after:
   "userInput.addEventListener('keydown', e => { ... });"
   in the CHATBOT section of script.js
================================================================ */

/* ── Voice button injection ── */
(function initVoice() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;

  const micBtn = $id('mic-btn');
  if (!micBtn) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition       = new SpeechRecognition();
  recognition.lang        = 'en-US';
  recognition.continuous  = false;
  recognition.interimResults = false;

  let isListening = false;

  recognition.onstart = () => {
    isListening = true;
    micBtn.classList.add('mic-listening');
    micBtn.setAttribute('aria-label', 'Stop listening');
  };

  recognition.onend = () => {
    isListening = false;
    micBtn.classList.remove('mic-listening');
    micBtn.setAttribute('aria-label', 'Voice input');
    if (userInput.value.trim()) sendMessage();
  };

  recognition.onresult = e => {
    userInput.value = e.results[0][0].transcript;
  };

  recognition.onerror = e => {
    isListening = false;
    micBtn.classList.remove('mic-listening');
    micBtn.setAttribute('aria-label', 'Voice input');
    if (e.error === 'not-allowed') {
      addMessage('bot', 'Microphone access was denied. Enable it in your browser settings to use voice input.');
    }
  };

  micBtn.addEventListener('click', () => {
    if (isListening) {
      recognition.stop();
    } else {
      userInput.value = '';
      try { recognition.start(); } catch (err) { /* already running */ }
    }
  });
})();

/* ================================================================
   GA4 CUSTOM EVENT TRACKING
================================================================ */

function gtagEvent(name, params = {}) {
  if (typeof gtag !== 'undefined') gtag('event', name, params);
}

/* ── 1. Resume view ── */
$id('resumeViewBtn')?.addEventListener('click', () => {
  gtagEvent('resume_view', { method: 'modal' });
});

/* ── 2. Resume download ── */
document.querySelector('.resume-download-btn')?.addEventListener('click', () => {
  gtagEvent('resume_download', { method: 'desktop_button' });
});

/* ── Mobile resume fallback download ── */
document.querySelector('.resume-fallback-btn.secondary')?.addEventListener('click', () => {
  gtagEvent('resume_download', { method: 'mobile_fallback' });
});

/* ── Mobile resume open full PDF ── */
document.querySelector('.resume-fallback-btn.primary')?.addEventListener('click', () => {
  gtagEvent('resume_open_pdf', { method: 'mobile_fallback' });
});

/* ── 3. Chatbot opened ── */
// $id('chat-toggle')?.addEventListener('click', () => {
//   gtagEvent('chatbot_open');
// });

/* ── 4. Social links ── */
document.querySelectorAll('.social-links a').forEach(link => {
  link.addEventListener('click', () => {
    const label = link.getAttribute('aria-label') || '';
    const platform = label.includes('GitHub')   ? 'GitHub'
                   : label.includes('LinkedIn') ? 'LinkedIn'
                   : label.includes('Facebook') ? 'Facebook'
                   : label.includes('X (Twitter)') ? 'X'
                   : 'Unknown';
    gtagEvent('social_click', { platform });
  });
});

/* ── 5. Project card opened (modal) ── */

/* ── 6. Project GitHub link clicked (inside modal) ── */
$id('modalGithub')?.addEventListener('click', () => {
  gtagEvent('project_github_click', {
    project_name: $id('modalTitle')?.textContent || 'unknown'
  });
});

/* ── 7. Project demo link clicked (inside modal) ── */
$id('modalDemo')?.addEventListener('click', () => {
  gtagEvent('project_demo_click', {
    project_name: $id('modalTitle')?.textContent || 'unknown'
  });
});

/* ── 8. Contact form submitted (only on success) ── */
// Already handled inside the inline <script> in index.html — don't add again here

/* ── 9. Section visibility (fires once per section per page load) ── */
const trackingSections = ['about', 'projects', 'skills', 'research', 'experience', 'contact'];
const sectionTracker = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      gtagEvent('section_viewed', { section_name: entry.target.id });
      sectionTracker.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

trackingSections.forEach(id => {
  const el = $id(id);
  if (el) sectionTracker.observe(el);
});

/* ── 10. Scroll depth milestones ── */
const depthFired = {};
window.addEventListener('scroll', () => {
  const denominator = document.body.scrollHeight - window.innerHeight;
  if (denominator <= 0) return; // Prevent division by zero
  const scrollPct = Math.round((window.scrollY / denominator) * 100);
  [25, 50, 75, 90].forEach(milestone => {
    if (scrollPct >= milestone && !depthFired[milestone]) {
      depthFired[milestone] = true;
      gtagEvent('scroll_depth', { depth_percent: milestone, label: milestone + '%' });
    }
  });
});

/* ── 11. Time on page (fires at 30s and 60s) ── */
[5000, 10000, 30000, 60000, 120000].forEach(ms => {
  setTimeout(() => {
    gtagEvent('time_on_page', { seconds: ms / 1000 });
  }, ms);
});

/* ── 12. Dark mode toggled ── */
$id('darkModeToggle')?.addEventListener('click', () => {
  const isNowDark = document.body.classList.contains('dark-mode');
  gtagEvent('theme_toggle', { theme: isNowDark ? 'light' : 'dark' });
});

/* ── 13. Chatbot message sent ── */

/* ── 14. Chatbot session duration ── */
$id('chat-toggle')?.addEventListener('click', () => {
  chatOpenTime = Date.now();
});
