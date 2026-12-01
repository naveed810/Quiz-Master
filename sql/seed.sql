-- ============================================================================
-- QUIZMASTER - SEED DATA FOR EXISTING SUPABASE SCHEMA
-- Uses existing categories (1: HTML, 2: CSS, 3: JavaScript, 4: Python)
-- Inserts 40 questions (10 per category) into public.questions
-- Inserts correct answers into public.answer_keys (correct_option TEXT)
-- Idempotent: Prevents duplicate insertions
-- ============================================================================

DO $$
DECLARE
    q_id BIGINT;
BEGIN
    -- ========================================================================
    -- 1. HTML QUESTIONS (Category ID: 1)
    -- ========================================================================

    -- HTML Q1
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which HTML5 element represents self-contained content frequently used for blog posts, news articles, or comments?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which HTML5 element represents self-contained content frequently used for blog posts, news articles, or comments?',
                '["<section>", "<article>", "<aside>", "<div>"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '<article>');
    END IF;

    -- HTML Q2
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'What does the ''async'' attribute on a <script> tag do during HTML document parsing?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'What does the ''async'' attribute on a <script> tag do during HTML document parsing?',
                '["Executes the script only after DOMContentLoaded fires", "Downloads the script asynchronously and executes it immediately when loaded, pausing parser", "Pauses parsing until script is downloaded and executed", "Delays script execution until the user interacts with the page"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Downloads the script asynchronously and executes it immediately when loaded, pausing parser');
    END IF;

    -- HTML Q3
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which input type is specifically designed for international phone numbers in modern HTML5 forms?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which input type is specifically designed for international phone numbers in modern HTML5 forms?',
                '["<input type=\"number\">", "<input type=\"phone\">", "<input type=\"tel\">", "<input type=\"contact\">"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '<input type="tel">');
    END IF;

    -- HTML Q4
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'What is the primary role of the HTML5 <picture> element?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'What is the primary role of the HTML5 <picture> element?',
                '["To create canvas drawings with GPU acceleration", "To provide responsive images by declaring multiple sources for different display contexts", "To display stereoscopic 3D images", "To replace CSS background images in modern browsers"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'To provide responsive images by declaring multiple sources for different display contexts');
    END IF;

    -- HTML Q5
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which attribute should be added to an <iframe> to restrict potential security risks such as executing unapproved scripts or plugins?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which attribute should be added to an <iframe> to restrict potential security risks such as executing unapproved scripts or plugins?',
                '["secure=\"true\"", "sandbox", "isolated", "crossorigin=\"strict\""]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'sandbox');
    END IF;

    -- HTML Q6
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which semantic tag is the most appropriate container for footer navigation links and legal disclaimers?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which semantic tag is the most appropriate container for footer navigation links and legal disclaimers?',
                '["<bottom>", "<footer>", "<aside>", "<summary>"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '<footer>');
    END IF;

    -- HTML Q7
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'What does the ''rel="noopener noreferrer"'' attribute pair prevent when used with target="_blank" on links?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'What does the ''rel="noopener noreferrer"'' attribute pair prevent when used with target="_blank" on links?',
                '["It prevents search engines from indexing the target URL", "It prevents tabnabbing security attacks by ensuring window.opener is null and stripping the Referer header", "It prevents the browser from caching the linked resource", "It forces the linked webpage to open inside an embedded modal"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'It prevents tabnabbing security attacks by ensuring window.opener is null and stripping the Referer header');
    END IF;

    -- HTML Q8
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which HTML5 attribute allows native client-side regular expression validation on form input fields?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which HTML5 attribute allows native client-side regular expression validation on form input fields?',
                '["regex", "validate", "pattern", "rule"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'pattern');
    END IF;

    -- HTML Q9
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'In accessibility (a11y), what is the function of the ''aria-live="polite"'' attribute?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'In accessibility (a11y), what is the function of the ''aria-live="polite"'' attribute?',
                '["Immediately interrupts screen readers to announce changes", "Announces dynamic content updates to assistive tech users when the user is idle", "Translates the text into the user local dialect", "Highlights the element with a glowing high-contrast outline"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Announces dynamic content updates to assistive tech users when the user is idle');
    END IF;

    -- HTML Q10
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 1 AND question_text = 'Which element should be used inside a <video> element to specify subtitles, closed captions, or chapter titles?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (1, 'Which element should be used inside a <video> element to specify subtitles, closed captions, or chapter titles?',
                '["<caption>", "<track>", "<subtitles>", "<meta>"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '<track>');
    END IF;


    -- ========================================================================
    -- 2. CSS QUESTIONS (Category ID: 2)
    -- ========================================================================

    -- CSS Q1
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'What is the purpose of setting ''box-sizing: border-box'' on elements in modern CSS?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'What is the purpose of setting ''box-sizing: border-box'' on elements in modern CSS?',
                '["Removes all margins from block level elements", "Includes padding and border within the specified width and height", "Applies an outline border to assist layout debugging", "Stops children from overflowing their parent container"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Includes padding and border within the specified width and height');
    END IF;

    -- CSS Q2
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'In CSS Flexbox, what is the default value of the ''flex-direction'' property?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'In CSS Flexbox, what is the default value of the ''flex-direction'' property?',
                '["column", "row", "row-reverse", "initial"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'row');
    END IF;

    -- CSS Q3
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'Which CSS property enables hardware-accelerated frosted glass blur effects in glassmorphism designs?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'Which CSS property enables hardware-accelerated frosted glass blur effects in glassmorphism designs?',
                '["filter: blur()", "backdrop-filter: blur()", "background-blur", "surface-filter"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'backdrop-filter: blur()');
    END IF;

    -- CSS Q4
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'In CSS Grid, what does ''grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))'' achieve?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'In CSS Grid, what does ''grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))'' achieve?',
                '["Creates exactly 4 fixed columns", "Automatically creates as many columns as fit the viewport, each at least 280px wide and expanding evenly", "Shrinks columns smaller than 280px on mobile screens", "Repeats 280 columns across the grid container"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Automatically creates as many columns as fit the viewport, each at least 280px wide and expanding evenly');
    END IF;

    -- CSS Q5
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'Which CSS specificity weight is the highest among the following?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'Which CSS specificity weight is the highest among the following?',
                '["An element selector with a pseudo-element (e.g., p::before)", "A class selector with a pseudo-class (e.g., .card:hover)", "An ID selector (e.g., #header)", "Ten element selectors chained together"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'An ID selector (e.g., #header)');
    END IF;

    -- CSS Q6
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'How do you declare and access a custom property (CSS Variable) in standard CSS?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'How do you declare and access a custom property (CSS Variable) in standard CSS?',
                '["Declare: $primary-color; Access: $primary-color", "Declare: --primary-color: #fff; Access: var(--primary-color)", "Declare: @primary-color; Access: fetch(--primary-color)", "Declare: #var-primary; Access: attr(primary)"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Declare: --primary-color: #fff; Access: var(--primary-color)');
    END IF;

    -- CSS Q7
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'What does the CSS ''clamp(1rem, 2.5vw, 2.5rem)'' function do?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'What does the CSS ''clamp(1rem, 2.5vw, 2.5rem)'' function do?',
                '["Forces the font size to always be 2.5vw", "Restricts the value to a minimum of 1rem, ideal value of 2.5vw, and maximum of 2.5rem", "Animates between 1rem and 2.5rem in 2.5 seconds", "Calculates the average of the three provided values"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Restricts the value to a minimum of 1rem, ideal value of 2.5vw, and maximum of 2.5rem');
    END IF;

    -- CSS Q8
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'What is the effect of ''transform: translateZ(0)'' or ''will-change: transform'' on modern browser rendering?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'What is the effect of ''transform: translateZ(0)'' or ''will-change: transform'' on modern browser rendering?',
                '["Disables all CSS transitions on that element", "Promotes the element to its own GPU compositor layer, minimizing repaints and reflows", "Flattens 3D objects into 2D canvas surfaces", "Resets z-index stacking context back to root"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Promotes the element to its own GPU compositor layer, minimizing repaints and reflows');
    END IF;

    -- CSS Q9
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'Which CSS pseudo-class matches an element if ANY of its descendants match a given selector (often referred to as the parent selector)?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'Which CSS pseudo-class matches an element if ANY of its descendants match a given selector (often referred to as the parent selector)?',
                '[":parent()", ":is()", ":has()", ":where()"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, ':has()');
    END IF;

    -- CSS Q10
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 2 AND question_text = 'When using ''position: absolute'', which ancestor element does the child position itself relative to?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (2, 'When using ''position: absolute'', which ancestor element does the child position itself relative to?',
                '["Always the <body> element", "The nearest ancestor with a position other than ''static''", "The direct parent element regardless of its position", "The nearest <div> element in the tree"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'The nearest ancestor with a position other than ''static''');
    END IF;


    -- ========================================================================
    -- 3. JAVASCRIPT QUESTIONS (Category ID: 3)
    -- ========================================================================

    -- JS Q1
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'What is the output of ''typeof NaN'' in JavaScript?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'What is the output of ''typeof NaN'' in JavaScript?',
                '["\"nan\"", "\"undefined\"", "\"number\"", "\"object\""]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '"number"');
    END IF;

    -- JS Q2
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'What is a Closure in JavaScript?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'What is a Closure in JavaScript?',
                '["A function that terminates immediately upon invocation", "A function bundled together with references to its surrounding lexical environment", "A method to encrypt JavaScript files before compilation", "An asynchronous callback executed after garbage collection"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'A function bundled together with references to its surrounding lexical environment');
    END IF;

    -- JS Q3
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'Which method returns a single Promise that resolves when all input promises have resolved, or rejects when any promise rejects?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'Which method returns a single Promise that resolves when all input promises have resolved, or rejects when any promise rejects?',
                '["Promise.race()", "Promise.any()", "Promise.all()", "Promise.allSettled()"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Promise.all()');
    END IF;

    -- JS Q4
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'In the JavaScript Event Loop, which queue has priority and executes before the regular Macrotask (Callback) queue?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'In the JavaScript Event Loop, which queue has priority and executes before the regular Macrotask (Callback) queue?',
                '["Microtask Queue (Job Queue)", "Worker Thread Queue", "Animation Frame Queue", "Network Queue"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Microtask Queue (Job Queue)');
    END IF;

    -- JS Q5
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'What does the Nullish Coalescing Operator (??) evaluate in: `const val = a ?? b`?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'What does the Nullish Coalescing Operator (??) evaluate in: `const val = a ?? b`?',
                '["Returns b only if a is false, 0, or \"\"", "Returns b only if a is null or undefined", "Returns whichever operand has greater truthiness", "Throws a TypeError if a is null"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Returns b only if a is null or undefined');
    END IF;

    -- JS Q6
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'How does an arrow function handle the ''this'' keyword differently than standard function declarations?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'How does an arrow function handle the ''this'' keyword differently than standard function declarations?',
                '["It creates its own dynamic this on each invocation", "It binds this to the global window object in strict mode", "It lexically binds this from the enclosing execution scope", "It throws a ReferenceError if this is referenced"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'It lexically binds this from the enclosing execution scope');
    END IF;

    -- JS Q7
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'Which native JavaScript method creates a deep clone of complex nested objects including Dates and Maps without serializing functions?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'Which native JavaScript method creates a deep clone of complex nested objects including Dates and Maps without serializing functions?',
                '["Object.assign()", "JSON.parse(JSON.stringify())", "structuredClone()", "Object.freeze()"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'structuredClone()');
    END IF;

    -- JS Q8
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'What will be logged: `console.log(1 + ''2'' + 3)`?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'What will be logged: `console.log(1 + ''2'' + 3)`?',
                '["6", "\"123\"", "\"33\"", "NaN"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '"123"');
    END IF;

    -- JS Q9
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'What does ''event.stopPropagation()'' do when triggered inside an event listener?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'What does ''event.stopPropagation()'' do when triggered inside an event listener?',
                '["Prevents the browser default action for that event", "Prevents the event from bubbling up or capturing further along the DOM tree", "Removes the event listener permanently", "Cancels any associated asynchronous timers"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Prevents the event from bubbling up or capturing further along the DOM tree');
    END IF;

    -- JS Q10
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 3 AND question_text = 'Which feature enables asynchronous iteration using ''for await (const x of generator())''?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (3, 'Which feature enables asynchronous iteration using ''for await (const x of generator())''?',
                '["Async Generators and Async Iterables (Symbol.asyncIterator)", "Web Workers API", "SharedArrayBuffer", "Service Worker push notifications"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Async Generators and Async Iterables (Symbol.asyncIterator)');
    END IF;


    -- ========================================================================
    -- 4. PYTHON QUESTIONS (Category ID: 4)
    -- ========================================================================

    -- PY Q1
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'Which Python data structure is ordered, mutable, and allows duplicate elements?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'Which Python data structure is ordered, mutable, and allows duplicate elements?',
                '["tuple", "set", "list", "frozenset"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'list');
    END IF;

    -- PY Q2
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What is the role of Python''s Global Interpreter Lock (GIL)?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What is the role of Python''s Global Interpreter Lock (GIL)?',
                '["Prevents memory leaks in circular references", "A mutex that allows only one native thread to execute Python bytecode at a time in CPython", "Encrypts compiled bytecode .pyc files", "Enforces static type checking at runtime"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'A mutex that allows only one native thread to execute Python bytecode at a time in CPython');
    END IF;

    -- PY Q3
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What keyword converts a regular function into a Python Generator that produces values lazily on demand?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What keyword converts a regular function into a Python Generator that produces values lazily on demand?',
                '["return", "yield", "generate", "produce"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'yield');
    END IF;

    -- PY Q4
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What is the result of `[x**2 for x in range(5) if x % 2 == 0]`?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What is the result of `[x**2 for x in range(5) if x % 2 == 0]`?',
                '["[0, 1, 4, 9, 16]", "[0, 4, 16]", "[1, 9]", "[4, 16]"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '[0, 4, 16]');
    END IF;

    -- PY Q5
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What does the ''*args'' and ''**kwargs'' syntax allow in a function signature?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What does the ''*args'' and ''**kwargs'' syntax allow in a function signature?',
                '["Accepts pointer references and dereferenced objects", "Accepts an arbitrary number of positional arguments and keyword arguments respectively", "Creates automatic multithreading workers", "Validates argument types against docstrings"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Accepts an arbitrary number of positional arguments and keyword arguments respectively');
    END IF;

    -- PY Q6
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'In Python OOP, what dunder (special) method must be implemented to support the context manager ''with'' statement?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'In Python OOP, what dunder (special) method must be implemented to support the context manager ''with'' statement?',
                '["__init__ and __del__", "__enter__ and __exit__", "__open__ and __close__", "__start__ and __stop__"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '__enter__ and __exit__');
    END IF;

    -- PY Q7
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What happens if you define a mutable default parameter like `def add_item(item, items=[]):` in Python?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What happens if you define a mutable default parameter like `def add_item(item, items=[]):` in Python?',
                '["Python creates a fresh new list on every invocation", "The default list is created once when function is defined and persists/mutates across calls", "A SyntaxError is thrown by the compiler", "The list is automatically frozen into an immutable tuple"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'The default list is created once when function is defined and persists/mutates across calls');
    END IF;

    -- PY Q8
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'Which method is the idiomatic Python way to merge two dictionaries in Python 3.9+?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'Which method is the idiomatic Python way to merge two dictionaries in Python 3.9+?',
                '["dict1.combine(dict2)", "merged = dict1 | dict2", "merged = dict1 + dict2", "dict1.append(dict2)"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'merged = dict1 | dict2');
    END IF;

    -- PY Q9
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'What is the purpose of the ''functools.wraps'' decorator when authoring custom Python decorators?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'What is the purpose of the ''functools.wraps'' decorator when authoring custom Python decorators?',
                '["Increases the performance of the decorated function by 20%", "Preserves the original function name, docstring, and module metadata", "Enforces strict argument type-casting", "Automatically caches function return values"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, 'Preserves the original function name, docstring, and module metadata');
    END IF;

    -- PY Q10
    IF NOT EXISTS (SELECT 1 FROM public.questions WHERE category_id = 4 AND question_text = 'How does Python''s `is` operator differ from the `==` operator?') THEN
        INSERT INTO public.questions (category_id, question_text, options)
        VALUES (4, 'How does Python''s `is` operator differ from the `==` operator?',
                '["`is` compares memory identity (address), whereas `==` compares value equality", "`is` compares values and `==` compares data types", "`is` is only valid for boolean logic", "There is no difference in modern Python"]'::jsonb)
        RETURNING id INTO q_id;

        INSERT INTO public.answer_keys (question_id, correct_option)
        VALUES (q_id, '`is` compares memory identity (address), whereas `==` compares value equality');
    END IF;

END $$;
