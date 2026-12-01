// ============================================================================
// QUIZMASTER - IN-MEMORY STORE MATCHING EXISTING SUPABASE SCHEMA
// Uses BIGINT IDs (1..40), text correct_option, and exact column shapes
// ============================================================================

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'dev_store.json');

const initialCategories = [
  { id: 1, name: 'HTML', description: 'Test your HTML knowledge' },
  { id: 2, name: 'CSS', description: 'Test your CSS styling knowledge' },
  { id: 3, name: 'JavaScript', description: 'Test your JavaScript programming knowledge' },
  { id: 4, name: 'Python', description: 'Test your Python programming knowledge' }
];

const initialQuestions = [
  // --- HTML (1..10) ---
  { id: 1, category_id: 1, question_text: 'Which HTML5 element represents self-contained content frequently used for blog posts, news articles, or comments?', options: ['<section>', '<article>', '<aside>', '<div>'] },
  { id: 2, category_id: 1, question_text: "What does the 'async' attribute on a <script> tag do during HTML document parsing?", options: ['Executes the script only after DOMContentLoaded fires', 'Downloads the script asynchronously and executes it immediately when loaded, pausing parser', 'Pauses parsing until script is downloaded and executed', 'Delays script execution until the user interacts with the page'] },
  { id: 3, category_id: 1, question_text: 'Which input type is specifically designed for international phone numbers in modern HTML5 forms?', options: ['<input type="number">', '<input type="phone">', '<input type="tel">', '<input type="contact">'] },
  { id: 4, category_id: 1, question_text: 'What is the primary role of the HTML5 <picture> element?', options: ['To create canvas drawings with GPU acceleration', 'To provide responsive images by declaring multiple sources for different display contexts', 'To display stereoscopic 3D images', 'To replace CSS background images in modern browsers'] },
  { id: 5, category_id: 1, question_text: 'Which attribute should be added to an <iframe> to restrict potential security risks such as executing unapproved scripts or plugins?', options: ['secure="true"', 'sandbox', 'isolated', 'crossorigin="strict"'] },
  { id: 6, category_id: 1, question_text: 'Which semantic tag is the most appropriate container for footer navigation links and legal disclaimers?', options: ['<bottom>', '<footer>', '<aside>', '<summary>'] },
  { id: 7, category_id: 1, question_text: "What does the 'rel=\"noopener noreferrer\"' attribute pair prevent when used with target=\"_blank\" on links?", options: ['It prevents search engines from indexing the target URL', 'It prevents tabnabbing security attacks by ensuring window.opener is null and stripping the Referer header', 'It prevents the browser from caching the linked resource', 'It forces the linked webpage to open inside an embedded modal'] },
  { id: 8, category_id: 1, question_text: 'Which HTML5 attribute allows native client-side regular expression validation on form input fields?', options: ['regex', 'validate', 'pattern', 'rule'] },
  { id: 9, category_id: 1, question_text: "In accessibility (a11y), what is the function of the 'aria-live=\"polite\"' attribute?", options: ['Immediately interrupts screen readers to announce changes', 'Announces dynamic content updates to assistive tech users when the user is idle', 'Translates the text into the user local dialect', 'Highlights the element with a glowing high-contrast outline'] },
  { id: 10, category_id: 1, question_text: 'Which element should be used inside a <video> element to specify subtitles, closed captions, or chapter titles?', options: ['<caption>', '<track>', '<subtitles>', '<meta>'] },

  // --- CSS (11..20) ---
  { id: 11, category_id: 2, question_text: "What is the purpose of setting 'box-sizing: border-box' on elements in modern CSS?", options: ['Removes all margins from block level elements', 'Includes padding and border within the specified width and height', 'Applies an outline border to assist layout debugging', 'Stops children from overflowing their parent container'] },
  { id: 12, category_id: 2, question_text: "In CSS Flexbox, what is the default value of the 'flex-direction' property?", options: ['column', 'row', 'row-reverse', 'initial'] },
  { id: 13, category_id: 2, question_text: 'Which CSS property enables hardware-accelerated frosted glass blur effects in glassmorphism designs?', options: ['filter: blur()', 'backdrop-filter: blur()', 'background-blur', 'surface-filter'] },
  { id: 14, category_id: 2, question_text: "In CSS Grid, what does 'grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))' achieve?", options: ['Creates exactly 4 fixed columns', 'Automatically creates as many columns as fit the viewport, each at least 280px wide and expanding evenly', 'Shrinks columns smaller than 280px on mobile screens', 'Repeats 280 columns across the grid container'] },
  { id: 15, category_id: 2, question_text: 'Which CSS specificity weight is the highest among the following?', options: ['An element selector with a pseudo-element (e.g., p::before)', 'A class selector with a pseudo-class (e.g., .card:hover)', 'An ID selector (e.g., #header)', 'Ten element selectors chained together'] },
  { id: 16, category_id: 2, question_text: 'How do you declare and access a custom property (CSS Variable) in standard CSS?', options: ['Declare: $primary-color; Access: $primary-color', 'Declare: --primary-color: #fff; Access: var(--primary-color)', 'Declare: @primary-color; Access: fetch(--primary-color)', 'Declare: #var-primary; Access: attr(primary)'] },
  { id: 17, category_id: 2, question_text: "What does the CSS 'clamp(1rem, 2.5vw, 2.5rem)' function do?", options: ['Forces the font size to always be 2.5vw', 'Restricts the value to a minimum of 1rem, ideal value of 2.5vw, and maximum of 2.5rem', 'Animates between 1rem and 2.5rem in 2.5 seconds', 'Calculates the average of the three provided values'] },
  { id: 18, category_id: 2, question_text: "What is the effect of 'transform: translateZ(0)' or 'will-change: transform' on modern browser rendering?", options: ['Disables all CSS transitions on that element', 'Promotes the element to its own GPU compositor layer, minimizing repaints and reflows', 'Flattens 3D objects into 2D canvas surfaces', 'Resets z-index stacking context back to root'] },
  { id: 19, category_id: 2, question_text: 'Which CSS pseudo-class matches an element if ANY of its descendants match a given selector (often referred to as the parent selector)?', options: [':parent()', ':is()', ':has()', ':where()'] },
  { id: 20, category_id: 2, question_text: "When using 'position: absolute', which ancestor element does the child position itself relative to?", options: ['Always the <body> element', "The nearest ancestor with a position other than 'static'", 'The direct parent element regardless of its position', 'The nearest <div> element in the tree'] },

  // --- JavaScript (21..30) ---
  { id: 21, category_id: 3, question_text: "What is the output of 'typeof NaN' in JavaScript?", options: ['"nan"', '"undefined"', '"number"', '"object"'] },
  { id: 22, category_id: 3, question_text: 'What is a Closure in JavaScript?', options: ['A function that terminates immediately upon invocation', 'A function bundled together with references to its surrounding lexical environment', 'A method to encrypt JavaScript files before compilation', 'An asynchronous callback executed after garbage collection'] },
  { id: 23, category_id: 3, question_text: 'Which method returns a single Promise that resolves when all input promises have resolved, or rejects when any promise rejects?', options: ['Promise.race()', 'Promise.any()', 'Promise.all()', 'Promise.allSettled()'] },
  { id: 24, category_id: 3, question_text: 'In the JavaScript Event Loop, which queue has priority and executes before the regular Macrotask (Callback) queue?', options: ['Microtask Queue (Job Queue)', 'Worker Thread Queue', 'Animation Frame Queue', 'Network Queue'] },
  { id: 25, category_id: 3, question_text: 'What does the Nullish Coalescing Operator (??) evaluate in: `const val = a ?? b`?', options: ['Returns b only if a is false, 0, or ""', 'Returns b only if a is null or undefined', 'Returns whichever operand has greater truthiness', 'Throws a TypeError if a is null'] },
  { id: 26, category_id: 3, question_text: "How does an arrow function handle the 'this' keyword differently than standard function declarations?", options: ['It creates its own dynamic this on each invocation', 'It binds this to the global window object in strict mode', 'It lexically binds this from the enclosing execution scope', 'It throws a ReferenceError if this is referenced'] },
  { id: 27, category_id: 3, question_text: 'Which native JavaScript method creates a deep clone of complex nested objects including Dates and Maps without serializing functions?', options: ['Object.assign()', 'JSON.parse(JSON.stringify())', 'structuredClone()', 'Object.freeze()'] },
  { id: 28, category_id: 3, question_text: "What will be logged: `console.log(1 + '2' + 3)`?", options: ['6', '"123"', '"33"', 'NaN'] },
  { id: 29, category_id: 3, question_text: "What does 'event.stopPropagation()' do when triggered inside an event listener?", options: ['Prevents the browser default action for that event', 'Prevents the event from bubbling up or capturing further along the DOM tree', 'Removes the event listener permanently', 'Cancels any associated asynchronous timers'] },
  { id: 30, category_id: 3, question_text: "Which feature enables asynchronous iteration using 'for await (const x of generator())'?", options: ['Async Generators and Async Iterables (Symbol.asyncIterator)', 'Web Workers API', 'SharedArrayBuffer', 'Service Worker push notifications'] },

  // --- Python (31..40) ---
  { id: 31, category_id: 4, question_text: 'Which Python data structure is ordered, mutable, and allows duplicate elements?', options: ['tuple', 'set', 'list', 'frozenset'] },
  { id: 32, category_id: 4, question_text: "What is the role of Python's Global Interpreter Lock (GIL)?", options: ['Prevents memory leaks in circular references', 'A mutex that allows only one native thread to execute Python bytecode at a time in CPython', 'Encrypts compiled bytecode .pyc files', 'Enforces static type checking at runtime'] },
  { id: 33, category_id: 4, question_text: 'What keyword converts a regular function into a Python Generator that produces values lazily on demand?', options: ['return', 'yield', 'generate', 'produce'] },
  { id: 34, category_id: 4, question_text: 'What is the result of `[x**2 for x in range(5) if x % 2 == 0]`?', options: ['[0, 1, 4, 9, 16]', '[0, 4, 16]', '[1, 9]', '[4, 16]'] },
  { id: 35, category_id: 4, question_text: "What does the '*args' and '**kwargs' syntax allow in a function signature?", options: ['Accepts pointer references and dereferenced objects', 'Accepts an arbitrary number of positional arguments and keyword arguments respectively', 'Creates automatic multithreading workers', 'Validates argument types against docstrings'] },
  { id: 36, category_id: 4, question_text: "In Python OOP, what dunder (special) method must be implemented to support the context manager 'with' statement?", options: ['__init__ and __del__', '__enter__ and __exit__', '__open__ and __close__', '__start__ and __stop__'] },
  { id: 37, category_id: 4, question_text: 'What happens if you define a mutable default parameter like `def add_item(item, items=[]):` in Python?', options: ['Python creates a fresh new list on every invocation', 'The default list is created once when function is defined and persists/mutates across calls', 'A SyntaxError is thrown by the compiler', 'The list is automatically frozen into an immutable tuple'] },
  { id: 38, category_id: 4, question_text: 'Which method is the idiomatic Python way to merge two dictionaries in Python 3.9+?', options: ['dict1.combine(dict2)', 'merged = dict1 | dict2', 'merged = dict1 + dict2', 'dict1.append(dict2)'] },
  { id: 39, category_id: 4, question_text: "What is the purpose of the 'functools.wraps' decorator when authoring custom Python decorators?", options: ['Increases the performance of the decorated function by 20%', 'Preserves the original function name, docstring, and module metadata', 'Enforces strict argument type-casting', 'Automatically caches function return values'] },
  { id: 40, category_id: 4, question_text: "How does Python's `is` operator differ from the `==` operator?", options: ['`is` compares memory identity (address), whereas `==` compares value equality', '`is` compares values and `==` compares data types', '`is` is only valid for boolean logic', 'There is no difference in modern Python'] }
];

// Mapping: question_id (number) -> correct_option (TEXT)
const initialAnswerKeys = {
  1: '<article>',
  2: 'Downloads the script asynchronously and executes it immediately when loaded, pausing parser',
  3: '<input type="tel">',
  4: 'To provide responsive images by declaring multiple sources for different display contexts',
  5: 'sandbox',
  6: '<footer>',
  7: 'It prevents tabnabbing security attacks by ensuring window.opener is null and stripping the Referer header',
  8: 'pattern',
  9: 'Announces dynamic content updates to assistive tech users when the user is idle',
  10: '<track>',

  11: 'Includes padding and border within the specified width and height',
  12: 'row',
  13: 'backdrop-filter: blur()',
  14: 'Automatically creates as many columns as fit the viewport, each at least 280px wide and expanding evenly',
  15: 'An ID selector (e.g., #header)',
  16: 'Declare: --primary-color: #fff; Access: var(--primary-color)',
  17: 'Restricts the value to a minimum of 1rem, ideal value of 2.5vw, and maximum of 2.5rem',
  18: 'Promotes the element to its own GPU compositor layer, minimizing repaints and reflows',
  19: ':has()',
  20: 'The nearest ancestor with a position other than \'static\'',

  21: '"number"',
  22: 'A function bundled together with references to its surrounding lexical environment',
  23: 'Promise.all()',
  24: 'Microtask Queue (Job Queue)',
  25: 'Returns b only if a is null or undefined',
  26: 'It lexically binds this from the enclosing execution scope',
  27: 'structuredClone()',
  28: '"123"',
  29: 'Prevents the event from bubbling up or capturing further along the DOM tree',
  30: 'Async Generators and Async Iterables (Symbol.asyncIterator)',

  31: 'list',
  32: 'A mutex that allows only one native thread to execute Python bytecode at a time in CPython',
  33: 'yield',
  34: '[0, 4, 16]',
  35: 'Accepts an arbitrary number of positional arguments and keyword arguments respectively',
  36: '__enter__ and __exit__',
  37: 'The default list is created once when function is defined and persists/mutates across calls',
  38: 'merged = dict1 | dict2',
  39: 'Preserves the original function name, docstring, and module metadata',
  40: '`is` compares memory identity (address), whereas `==` compares value equality'
};

const initialProfiles = [
  {
    id: 'e1111111-1111-1111-1111-111111111111',
    email: 'student@quizmaster.edu',
    password_hash: '$2a$10$wEkgz1aG9c7B8oJ3Q9P5e.p6tGvIq9fD/K4Lh5gQ2hM8nB7oI0u8e',
    full_name: 'Alex Johnson',
    role: 'student',
    created_at: new Date(Date.now() - 7 * 86400000).toISOString()
  },
  {
    id: 'e2222222-2222-2222-2222-222222222222',
    email: 'admin@quizmaster.edu',
    password_hash: '$2a$10$wEkgz1aG9c7B8oJ3Q9P5e.p6tGvIq9fD/K4Lh5gQ2hM8nB7oI0u8e',
    full_name: 'Professor Wayne',
    role: 'admin',
    created_at: new Date(Date.now() - 30 * 86400000).toISOString()
  }
];

const initialAttempts = [
  {
    id: 1,
    user_id: 'e1111111-1111-1111-1111-111111111111',
    category_id: 1,
    score: 8,
    total_questions: 10,
    created_at: new Date(Date.now() - 3 * 86400000).toISOString()
  }
];

class MockStore {
  constructor() {
    this.categories = JSON.parse(JSON.stringify(initialCategories));
    this.questions = JSON.parse(JSON.stringify(initialQuestions));
    this.answerKeys = JSON.parse(JSON.stringify(initialAnswerKeys));
    this.profiles = JSON.parse(JSON.stringify(initialProfiles));
    this.attempts = JSON.parse(JSON.stringify(initialAttempts));
    this.attemptAnswers = [];

    this.loadFromDisk();
  }

  loadFromDisk() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, 'utf-8');
        const data = JSON.parse(raw);
        if (data.categories) this.categories = data.categories;
        if (data.questions) this.questions = data.questions;
        if (data.answerKeys) this.answerKeys = data.answerKeys;
        if (data.profiles) this.profiles = data.profiles;
        if (data.attempts) this.attempts = data.attempts;
        if (data.attemptAnswers) this.attemptAnswers = data.attemptAnswers;
      }
    } catch (_) {}
  }

  saveToDisk() {
    try {
      const data = {
        categories: this.categories,
        questions: this.questions,
        answerKeys: this.answerKeys,
        profiles: this.profiles,
        attempts: this.attempts,
        attemptAnswers: this.attemptAnswers
      };
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (_) {}
  }

  findProfileByEmail(email) {
    return this.profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
  }

  findProfileById(id) {
    return this.profiles.find(p => p.id === id);
  }

  createProfile(profile) {
    this.profiles.push(profile);
    this.saveToDisk();
    return profile;
  }

  getCategories() {
    return this.categories.map(cat => ({
      ...cat,
      question_count: this.questions.filter(q => q.category_id === cat.id).length
    }));
  }

  getCategoryByIdOrName(val) {
    if (!val) return null;
    const str = String(val).toLowerCase();
    return this.categories.find(c => String(c.id) === str || c.name.toLowerCase() === str);
  }

  getQuestionsByCategory(catVal, limit = 10) {
    const cat = this.getCategoryByIdOrName(catVal);
    const catId = cat ? cat.id : parseInt(catVal, 10);
    const filtered = this.questions.filter(q => q.category_id === catId);

    // SECURITY: never return answer_keys
    return filtered.slice(0, limit).map(q => ({
      id: q.id,
      category_id: q.category_id,
      question_text: q.question_text,
      options: q.options
    }));
  }

  getAllQuestionsWithAnswers() {
    return this.questions.map(q => ({
      ...q,
      correct_option: this.answerKeys[q.id] || ''
    }));
  }

  addQuestion(questionData, correctOptionText) {
    const id = this.questions.length > 0 ? Math.max(...this.questions.map(q => q.id)) + 1 : 1;
    const newQ = {
      id,
      category_id: parseInt(questionData.category_id, 10),
      question_text: questionData.question_text,
      options: questionData.options,
      created_at: new Date().toISOString()
    };
    this.questions.push(newQ);
    this.answerKeys[id] = correctOptionText;
    this.saveToDisk();
    return { ...newQ, correct_option: correctOptionText };
  }

  updateQuestion(id, questionData, correctOptionText) {
    const numId = parseInt(id, 10);
    const idx = this.questions.findIndex(q => q.id === numId);
    if (idx === -1) return null;
    this.questions[idx] = {
      ...this.questions[idx],
      category_id: questionData.category_id ? parseInt(questionData.category_id, 10) : this.questions[idx].category_id,
      question_text: questionData.question_text || this.questions[idx].question_text,
      options: questionData.options || this.questions[idx].options
    };
    if (correctOptionText !== undefined) {
      this.answerKeys[numId] = correctOptionText;
    }
    this.saveToDisk();
    return { ...this.questions[idx], correct_option: this.answerKeys[numId] };
  }

  deleteQuestion(id) {
    const numId = parseInt(id, 10);
    const idx = this.questions.findIndex(q => q.id === numId);
    if (idx === -1) return false;
    this.questions.splice(idx, 1);
    delete this.answerKeys[numId];
    this.saveToDisk();
    return true;
  }

  submitQuiz({ userId, categoryId, answers }) {
    const cat = this.getCategoryByIdOrName(categoryId);
    const catId = cat ? cat.id : parseInt(categoryId, 10);
    const catQuestions = this.questions.filter(q => q.category_id === catId);

    const questionMap = new Map();
    catQuestions.forEach(q => questionMap.set(q.id, q));

    let correctCount = 0;
    const recordedAnswers = [];

    answers.forEach(item => {
      const qId = parseInt(item.questionId, 10);
      const q = questionMap.get(qId);
      if (q) {
        const correctText = this.answerKeys[qId];
        // Selected option can be sent as text or index
        let selectedText = item.selectedOption;
        if (selectedText === undefined && item.selectedOptionIndex !== undefined) {
          selectedText = q.options[item.selectedOptionIndex];
        }

        const isCorrect = Boolean(
          selectedText && correctText &&
          selectedText.trim().toLowerCase() === correctText.trim().toLowerCase()
        );
        if (isCorrect) correctCount++;

        recordedAnswers.push({
          question_id: qId,
          question_text: q.question_text,
          options: q.options,
          selected_option: selectedText || null,
          correct_option: correctText,
          is_correct: isCorrect
        });
      }
    });

    const totalQuestions = recordedAnswers.length;
    if (totalQuestions <= 0) {
      throw new Error('Quiz submission must include at least one valid question.');
    }

    const rawScore = Math.max(0, Math.min(correctCount, totalQuestions));
    const percentage = Math.round((rawScore / totalQuestions) * 100);
    const passed = percentage >= 60;
    const attemptId = this.attempts.length > 0 ? Math.max(...this.attempts.map(a => Number(a.id))) + 1 : 1;

    const attempt = {
      id: attemptId,
      user_id: userId,
      category_id: catId,
      score: rawScore,
      total_questions: totalQuestions,
      created_at: new Date().toISOString()
    };

    this.attempts.push(attempt);
    this.attemptAnswers.push({
      attempt_id: attemptId,
      answers: recordedAnswers
    });

    this.saveToDisk();

    return {
      attempt: {
        ...attempt,
        percentage,
        passed,
        correct_answers: rawScore,
        incorrect_answers: totalQuestions - rawScore,
        category_name: cat ? cat.name : 'General Quiz'
      },
      review: recordedAnswers
    };
  }

  getAttemptResult(attemptId) {
    const numId = parseInt(attemptId, 10);
    const attempt = this.attempts.find(a => Number(a.id) === numId);
    if (!attempt) return null;

    const cat = this.categories.find(c => c.id === attempt.category_id);
    const user = this.profiles.find(p => p.id === attempt.user_id);
    const details = this.attemptAnswers.find(aa => Number(aa.attempt_id) === numId);

    const answers = details ? details.answers : [];
    const totalQuestions = attempt.total_questions > 0 ? attempt.total_questions : (answers.length || 1);
    const rawScore = Math.max(0, Math.min(Number(attempt.score) || 0, totalQuestions));
    const correctAnswers = answers.length > 0 ? answers.filter(a => a.is_correct).length : rawScore;
    const percentage = Math.round((rawScore / totalQuestions) * 100);
    const passed = percentage >= 60;

    return {
      id: attempt.id,
      user_id: attempt.user_id,
      category_id: attempt.category_id,
      category_name: cat ? cat.name : 'Quiz',
      student_name: user ? user.full_name : 'Student',
      score: rawScore,
      percentage,
      passed,
      total_questions: totalQuestions,
      correct_answers: correctAnswers,
      incorrect_answers: Math.max(0, totalQuestions - correctAnswers),
      created_at: attempt.created_at,
      review: answers
    };
  }

  getUserAttempts(userId) {
    return this.attempts
      .filter(a => a.user_id === userId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .map(att => {
        const cat = this.categories.find(c => c.id === att.category_id);
        const details = this.attemptAnswers.find(aa => Number(aa.attempt_id) === Number(att.id));
        const answers = details ? details.answers : [];
        const total = att.total_questions > 0 ? att.total_questions : (answers.length || 1);
        const rawScore = Math.max(0, Math.min(Number(att.score) || 0, total));
        const correctAnswers = answers.length > 0 ? answers.filter(a => a.is_correct).length : rawScore;
        const percentage = Math.round((rawScore / total) * 100);

        return {
          id: att.id,
          category_id: att.category_id,
          category_name: cat ? cat.name : 'Quiz',
          score: rawScore,
          percentage,
          passed: percentage >= 60,
          total_questions: total,
          correct_answers: correctAnswers,
          incorrect_answers: Math.max(0, total - correctAnswers),
          created_at: att.created_at
        };
      });
  }

  getAllAttempts(limit = 50) {
    return this.attempts
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, limit)
      .map(att => {
        const cat = this.categories.find(c => c.id === att.category_id);
        const user = this.profiles.find(p => p.id === att.user_id);
        const totalQ = att.total_questions > 0 ? att.total_questions : 1;
        const rawScore = Math.max(0, Math.min(Number(att.score) || 0, totalQ));
        const percentage = Math.round((rawScore / totalQ) * 100);
        return {
          id: att.id,
          category_name: cat ? cat.name : 'Quiz',
          student_name: user ? user.full_name : 'Student',
          score: rawScore,
          percentage,
          passed: percentage >= 60,
          total_questions: totalQ,
          created_at: att.created_at
        };
      });
  }

  getLeaderboard(categoryVal = 'all') {
    let filtered = this.attempts;
    if (categoryVal && categoryVal !== 'all') {
      const cat = this.getCategoryByIdOrName(categoryVal);
      const catId = cat ? cat.id : parseInt(categoryVal, 10);
      filtered = this.attempts.filter(a => a.category_id === catId);
    }

    const studentMap = new Map();
    filtered.forEach(att => {
      const user = this.profiles.find(p => p.id === att.user_id);
      const uid = att.user_id;

      if (!studentMap.has(uid)) {
        studentMap.set(uid, {
          user_id: uid,
          full_name: user ? user.full_name : 'Student',
          role: user ? user.role : 'student',
          quizzes_taken: 0,
          total_score: 0,
          total_percentage: 0,
          correct_answers: 0,
          highest_score: 0,
          last_active: att.created_at
        });
      }

      const entry = studentMap.get(uid);
      const totalQ = Number(att.total_questions) > 0 ? Number(att.total_questions) : 1;
      const rawScore = Math.max(0, Math.min(Number(att.score) || 0, totalQ));
      const pct = Math.round((rawScore / totalQ) * 100);

      entry.quizzes_taken += 1;
      entry.total_score += rawScore;
      entry.correct_answers += rawScore;
      entry.total_percentage += pct;
      if (pct > entry.highest_score) {
        entry.highest_score = pct;
      }
      if (new Date(att.created_at) > new Date(entry.last_active)) {
        entry.last_active = att.created_at;
      }
    });

    const list = Array.from(studentMap.values()).map(s => ({
      user_id: s.user_id,
      full_name: s.full_name,
      role: s.role,
      quizzes_taken: s.quizzes_taken,
      total_score: s.total_score,
      correct_answers: s.correct_answers,
      highest_score: s.highest_score,
      average_score: s.quizzes_taken > 0 ? Math.round(s.total_percentage / s.quizzes_taken) : 0,
      last_active: s.last_active
    }));

    list.sort((a, b) => b.highest_score - a.highest_score || b.total_score - a.total_score || b.average_score - a.average_score);

    return list.map((item, idx) => ({
      rank: idx + 1,
      ...item
    }));
  }

  getPlatformStats() {
    const totalStudents = this.profiles.filter(p => p.role === 'student').length;
    const totalAttempts = this.attempts.length;
    const totalQuestions = this.questions.length;
    const avgScore = totalAttempts > 0
      ? Math.round(this.attempts.reduce((sum, a) => {
          const totalQ = Number(a.total_questions) > 0 ? Number(a.total_questions) : 1;
          const rawScore = Math.max(0, Math.min(Number(a.score) || 0, totalQ));
          return sum + (rawScore / totalQ) * 100;
        }, 0) / totalAttempts)
      : 0;

    return {
      total_students: totalStudents,
      total_attempts: totalAttempts,
      total_questions: totalQuestions,
      average_score: avgScore,
      total_categories: this.categories.length
    };
  }
}

const mockStore = new MockStore();
module.exports = mockStore;
