/*
 * "Start my movement journey" quiz.
 *
 * Flow: intro -> Q1 (picks the program) -> the program's follow-up question(s)
 *       -> Q4 (evaluation) -> result page with a Calendly button.
 * Life Beyond Pain asks about Medicare first; "Yes" goes to a screen-out page that
 * offers the six training programs instead.
 *
 * Link straight to a program (skips the intro and Q1) with ?program=KEY,
 * e.g. journey.html?program=glp1. Keys: balance, longevity, glp1, sport, bone, mobility, pain.
 *
 * Testimonials: set `story` on a program below, e.g.
 *   story: { quote: "I can carry my groceries up the stairs again.", who: "Margaret, 72" }
 * A program with story: null simply shows no testimonial.
 *
 * Calendly: answers pre-fill the 15min event's custom questions BY POSITION (a1 = first question).
 * Current order on that event (keep in sync if you reorder questions in Calendly):
 *   a1 "Please share anything that will help prepare..."  <- main concern from the quiz
 *   a2 Phone number                                        <- left blank for the person
 *   a3 "How did you hear about us?" (required)             <- "EnPhysion website quiz"
 *   a4 "Which program or primary goal..."                  <- program name
 *   a5 "In Person (Boston Area) or Virtual Evaluation"     <- eval answer
 */
(function () {
   var CALENDLY_URL = 'https://calendly.com/enphysion/15min';

   /* ---------- Programs (result pages) ---------- */
   var PROGRAMS = {
      balance: {
         name: 'Balance & Confidence',
         headline: 'Feel steady and sure on your feet again.',
         body: 'Balance is a skill, and it can be trained at any age. We start by measuring where you are, then build strength and reaction time where you need them most.',
         focus: ['Leg and hip strength', 'Balance and reaction drills', 'Making your home safer to move around in'],
         price: 'membership',
         story: null
      },
      longevity: {
         name: 'Longevity',
         headline: 'Stay strong, healthy, and independent for decades.',
         body: 'Muscle and strength are among the best predictors of a long, independent life, and strength training helps with blood sugar and blood pressure too. We build a plan around your body and your health goals.',
         focus: ['Progressive strength training', 'Tracking blood pressure, grip strength, and body composition with InBody scans', "Strength you'll feel in everyday life"],
         price: 'membership',
         story: null
      },
      glp1: {
         name: 'GLP-1 Strength Foundation',
         headline: 'Lose the weight, keep the muscle.',
         body: 'GLP-1 medications work, but a lot of the weight lost can be muscle. Our 4-month program is built to protect your strength while your medication does its job.',
         focus: ['Weekly virtual coached sessions', 'InBody scans at the start and at 4 months', 'A plan you can share with your prescribing doctor'],
         price: 'glp1',
         learnMore: 'glp1.html',
         story: null
      },
      sport: {
         name: 'Play Stronger',
         headline: 'Play longer, play better, skip the injuries.',
         body: 'Most sport injuries come from gaps in strength and mobility that nobody checked. We find yours and fix them, so you can play more often with less pain.',
         focus: ['Sport-specific strength and power', 'The injury-prone areas for your sport', 'Recovery between matches or rounds'],
         price: 'membership',
         story: null
      },
      bone: {
         name: 'Bone Health & Cognitive Preservation',
         headline: 'Strong bones. Sharp mind.',
         body: 'Strength and balance training is one of the best-studied ways to support bone density and brain health as we age. We build a safe, progressive plan.',
         focus: ['Bone-loading strength training, done safely', 'Balance and coordination work that challenges your brain', 'Tracking progress with grip strength and InBody scans'],
         price: 'membership',
         story: null
      },
      mobility: {
         name: 'Move Freely',
         headline: 'Less stiffness. More of what you love doing.',
         body: "Stiffness usually isn't just tightness. It's often weakness or how you move. We look at the whole picture, then give you a plan that fits into your day.",
         focus: ['Mobility and flexibility work', 'Strength in the areas holding you back', "Simple daily routines you'll actually do"],
         price: 'membership',
         story: null
      },
      pain: {
         name: 'Life Beyond Pain',
         headline: "Pain doesn't have to run your life.",
         body: "Long-lasting pain rarely goes away with rest alone. Our licensed physical therapists find what's driving it, then build strength and movement step by step, so you can do more with less pain.",
         focus: ['A full assessment by a licensed physical therapist', 'Gradual strength and movement work that calms pain down', "A plan for flare-ups so setbacks don't derail you"],
         price: 'membership',
         story: null
      }
   };

   // Programs offered on the Medicare screen-out page (everything except pain care)
   var TRAINING_PROGRAMS = ['balance', 'longevity', 'glp1', 'sport', 'bone', 'mobility'];

   /* ---------- Questions ---------- */
   var Q1 = {
      id: 'goal',
      text: "What's the main thing you'd like help with?",
      options: [
         { label: 'Feeling steadier on my feet and avoiding falls', program: 'balance' },
         { label: 'Living longer and healthier, including blood sugar or blood pressure', program: 'longevity' },
         { label: "I'm on a GLP-1 medication (Ozempic, Wegovy, Mounjaro, Zepbound)", program: 'glp1' },
         { label: 'Playing my sport better and staying injury-free', program: 'sport' },
         { label: 'Protecting my bones and keeping my mind sharp', program: 'bone' },
         { label: 'Moving more easily, with less stiffness', program: 'mobility' },
         { label: 'Living with ongoing pain (back, neck, joints)', program: 'pain' },
         { label: 'Something else / not sure', program: 'longevity', unsure: true }
      ]
   };

   // Each option's `line` is the personal sentence shown on the result page.
   var FOLLOWUPS = {
      balance: [{
         id: 'fall', text: 'Have you had a fall or a near-miss in the last year?',
         options: [
            { label: 'Yes, I fell', line: "After a fall, the right plan matters. We'll start gently and build from there." },
            { label: 'A close call', line: "A close call is your body's early warning. We'll build strength and balance before it becomes a fall." },
            { label: 'No, I want to stay ahead of it', line: 'Getting ahead of it is the smartest move. Most people wait too long.' }
         ]
      }],
      longevity: [{
         id: 'priority', text: 'What matters most to you?',
         options: [
            { label: 'Keeping strength and muscle', line: "Whether you've never lifted a weight or you already train, we'll build the right next step." },
            { label: 'Blood sugar or diabetes', line: "Building muscle gives your body more places to use blood sugar. We'll design around that." },
            { label: 'Blood pressure or heart health', line: "We'll track your blood pressure as you get stronger." },
            { label: 'All of it', line: "We'll build one plan that covers strength, blood sugar, and blood pressure together." }
         ]
      }],
      glp1: [{
         id: 'glp1time', text: 'How long have you been on your medication?',
         options: [
            { label: 'Just starting', line: 'Starting now is the best timing. We can protect muscle from week one.' },
            { label: 'Under 6 months', line: "You're in the middle of your weight loss, which is exactly when protecting muscle matters most." },
            { label: '6 months or more', line: 'Whether you are still losing or holding steady, building muscle now helps you keep your results.' }
         ]
      }],
      sport: [{
         id: 'sport', text: 'Which sport?',
         options: [
            { label: 'Pickleball', line: "Pickleball puts a lot of demand on knees, shoulders, and quick side-to-side movement. That's where we'd start." },
            { label: 'Tennis', line: "Tennis is hard on shoulders, elbows, and quick changes of direction. That's where we'd start." },
            { label: 'Golf', line: "Golf depends on hip and upper-back rotation and a strong core. That's where we'd start." },
            { label: 'Skiing', line: "Skiing asks a lot of your knees, hips, and legs. That's where we'd start." },
            { label: 'Something else', line: "We'll look at what your sport demands and build from there." }
         ]
      }, {
         id: 'sportpain', text: 'Any nagging pain when you play?',
         options: [
            { label: 'Yes', line: 'Our licensed physical therapists will look at that pain first.', calendly: 'Has pain when playing' },
            { label: 'No', line: '', calendly: 'No pain when playing' }
         ]
      }],
      bone: [{
         id: 'bonefit', text: 'Which best fits you?',
         options: [
            { label: 'Osteoporosis or low bone density', line: "Osteoporosis means your training has to be both safe and challenging. That's exactly what we design for." },
            { label: 'Menopause and bone health', line: 'Bone loss speeds up around menopause, which makes strength training more important than ever.' },
            { label: 'Memory or focus', line: 'Exercise that challenges your coordination works your brain as well as your body.' },
            { label: 'Family history of either', line: "Knowing your family history is a head start. We'll build a plan to stay ahead of it." },
            { label: 'I just want to stay ahead of it', line: 'Getting ahead of it is the smartest move. Most people wait too long.' }
         ]
      }],
      mobility: [{
         id: 'stiff', text: 'Where do you feel it most?',
         options: [
            { label: 'Back', line: "Back stiffness is one of the most common things we help with. We'll start with a full movement assessment." },
            { label: 'Hips', line: "Hip stiffness is one of the most common things we help with. We'll start with a full movement assessment." },
            { label: 'Knees', line: "Knee stiffness is one of the most common things we help with. We'll start with a full movement assessment." },
            { label: 'Shoulders and neck', line: "Shoulder and neck stiffness is one of the most common things we help with. We'll start with a full movement assessment." },
            { label: 'All over', line: "Stiffness all over usually has a few root causes. We'll start with a full movement assessment to find them." }
         ]
      }],
      pain: [{
         id: 'medicare', text: 'Do you have Medicare, including a Medicare Advantage plan?',
         options: [
            { label: 'Yes', screenOut: true },
            { label: 'No', calendly: '' }
         ]
      }, {
         id: 'painwhere', text: "Where's the pain?",
         options: [
            { label: 'Back', phrase: 'Back pain' },
            { label: 'Neck and shoulders', phrase: 'Neck and shoulder pain' },
            { label: 'Hips or knees', phrase: 'Hip or knee pain' },
            { label: 'Several places', phrase: 'Pain in several places' }
         ]
      }, {
         id: 'painlong', text: 'How long has it been going on?',
         options: [
            { label: 'Under 3 months', phrase: 'that started recently' },
            { label: '3 to 12 months', phrase: 'that has lasted for months' },
            { label: 'Over a year', phrase: 'that has lasted over a year' }
         ]
      }]
   };

   var Q4 = {
      id: 'eval', text: 'How would you like to start?',
      options: [
         { label: 'An in-person evaluation (Boston area)' },
         { label: 'A virtual evaluation, from anywhere' },
         { label: 'Not sure yet' }
      ]
   };

   /* ---------- State ---------- */
   var root = document.getElementById('journey');
   var state = { program: null, unsure: false, answers: {}, steps: [], index: 0 };
   var history = []; // snapshots for the Back button

   function snapshot() {
      return JSON.stringify({ program: state.program, unsure: state.unsure, answers: state.answers, index: state.index, view: state.view, stepIds: state.steps.map(function (s) { return s.id; }) });
   }

   function restore(json) {
      var s = JSON.parse(json);
      state.program = s.program;
      state.unsure = s.unsure;
      state.answers = s.answers;
      state.index = s.index;
      state.steps = stepsFromIds(s.stepIds);
      state.view = s.view;
   }

   function allQuestions() {
      var list = [Q1, Q4];
      Object.keys(FOLLOWUPS).forEach(function (k) { list = list.concat(FOLLOWUPS[k]); });
      return list;
   }

   function stepsFromIds(ids) {
      var qs = allQuestions();
      return ids.map(function (id) { return qs.filter(function (q) { return q.id === id; })[0]; });
   }

   function stepsFor(program, includeQ1) {
      var steps = includeQ1 ? [Q1] : [];
      if (program && !state.unsure) steps = steps.concat(FOLLOWUPS[program]);
      return steps.concat([Q4]);
   }

   /* ---------- Rendering ---------- */
   function el(html) {
      root.innerHTML = html;
      var h = root.querySelector('h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      var top = root.getBoundingClientRect().top + window.pageYOffset - 100;
      if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: 'smooth' });
   }

   function backButton() {
      return history.length ? '<button type="button" class="journey-back" data-action="back">&larr; Back</button>' : '';
   }

   function renderIntro() {
      state.view = 'intro';
      el(
         '<div class="journey-intro t-c g-20">' +
         "<h2>Let's find the right starting point for you.</h2>" +
         '<p class="c-g f-l">Everyone we work with comes in with a different goal. Tell us yours and we\'ll match you with a program and a free call with our team. No pressure, no commitment.</p>' +
         '<p class="c-g journey-small">4 quick questions &middot; about 60 seconds</p>' +
         '<button type="button" class="btn-m btn-blue journey-start" data-action="start">Let\'s go</button>' +
         '</div>'
      );
   }

   function renderQuestion() {
      state.view = 'question';
      var q = state.steps[state.index];
      // Before Q1 is answered the follow-up isn't known yet, so count it as one question
      var total = state.steps.length + (state.program ? 0 : 1);
      var pct = Math.round((state.index / total) * 100);
      var opts = q.options.map(function (o, i) {
         return '<button type="button" class="journey-option" data-action="answer" data-i="' + i + '">' + o.label + '</button>';
      }).join('');
      el(
         '<div class="journey-progress" aria-hidden="true"><div style="width:' + pct + '%"></div></div>' +
         '<p class="journey-count c-b">Question ' + (state.index + 1) + ' of ' + total + '</p>' +
         '<h2>' + q.text + '</h2>' +
         '<div class="journey-options">' + opts + '</div>' +
         backButton()
      );
   }

   function personalLine() {
      var a = state.answers;
      if (state.unsure) return "Not sure exactly what you need? That's what the free call is for. We'll figure it out together.";
      switch (state.program) {
         case 'sport':
            return [a.sport && a.sport.line, a.sportpain && a.sportpain.line].filter(Boolean).join(' ');
         case 'pain':
            if (a.painwhere && a.painlong) {
               return a.painwhere.phrase + ' ' + a.painlong.phrase + " is something we help with often. We'll start by understanding your full history.";
            }
            return '';
         default:
            var q = FOLLOWUPS[state.program][0];
            return a[q.id] ? a[q.id].line : '';
      }
   }

   function priceBlock(p) {
      if (p.price === 'glp1') {
         return '<div class="journey-price t-c g-10">' +
            '<p class="journey-price-label c-b">Program price</p>' +
            '<p class="glp-price-amount c-b">$199<span class="c-g">/month for 4 months</span></p>' +
            '<p class="c-g">Or $750 paid upfront. Your evaluation and InBody scans are included.</p>' +
            '<a class="link c-b" href="' + p.learnMore + '">Learn more about the program &rarr;</a>' +
            '</div>';
      }
      return '<div class="journey-price t-c g-10">' +
         '<p class="journey-price-label c-b">Start for</p>' +
         '<p class="glp-price-amount c-b">$149</p>' +
         '<p class="c-g">Your evaluation and one follow-up session in your first week. Then $99/month.</p>' +
         '</div>';
   }

   function storyBlock(p) {
      if (!p.story) return '';
      return '<blockquote class="journey-story">' +
         '<p>&ldquo;' + p.story.quote + '&rdquo;</p>' +
         '<cite class="c-b">' + p.story.who + '</cite>' +
         '</blockquote>';
   }

   function renderResult() {
      state.view = 'result';
      var p = PROGRAMS[state.program];
      var line = personalLine();
      el(
         '<div class="journey-progress" aria-hidden="true"><div style="width:100%"></div></div>' +
         '<div class="journey-result g-20">' +
         '<p class="glp-eyebrow c-b">Your program</p>' +
         '<h2 class="journey-program">' + p.name + '</h2>' +
         '<p class="journey-headline">' + p.headline + '</p>' +
         '<p class="c-g">' + p.body + '</p>' +
         (line ? '<p class="journey-personal">' + line + '</p>' : '') +
         '<div class="g-10"><h3>What we\'d focus on</h3><ul class="journey-focus">' +
         p.focus.map(function (f) { return '<li>' + f + '</li>'; }).join('') +
         '</ul></div>' +
         storyBlock(p) +
         priceBlock(p) +
         '<div class="journey-cta t-c g-20">' +
         '<h3 class="c-w">Next step: a free 15-minute call</h3>' +
         '<p class="c-w">Talk with our team about your goals, ask anything, and we\'ll tell you honestly whether we\'re the right fit.</p>' +
         '<a class="journey-book" href="' + calendlyLink() + '" target="_blank" rel="noopener" data-action="book"><button type="button" class="btn-m btn-white" tabindex="-1">Book my free call</button></a>' +
         '<p class="c-w journey-small">Or email <a class="link" href="mailto:info@enphysion.com">info@enphysion.com</a></p>' +
         '</div>' +
         '<div class="journey-foot">' + backButton() +
         '<button type="button" class="journey-back" data-action="restart">Start over</button></div>' +
         '</div>'
      );
      track('journey_result', { program: state.program });
   }

   function renderScreenOut() {
      state.view = 'screenout';
      var buttons = TRAINING_PROGRAMS.map(function (k) {
         return '<button type="button" class="journey-option" data-action="switch" data-program="' + k + '">' + PROGRAMS[k].name + '</button>';
      }).join('');
      el(
         '<div class="journey-result g-20">' +
         "<h2>Thanks for telling us. Here's the honest answer.</h2>" +
         "<p class=\"c-g\">Because of Medicare rules, we're not able to provide pain care for people with Medicare coverage. For pain, the best next step is to ask your doctor for a referral to a physical therapist who bills Medicare.</p>" +
         '<h3>Still want to get stronger? These programs are open to you.</h3>' +
         '<div class="journey-options journey-options-grid">' + buttons + '</div>' +
         '<div class="journey-foot">' + backButton() +
         '<button type="button" class="journey-back" data-action="restart">Start over</button></div>' +
         '</div>'
      );
      track('journey_screenout', {});
   }

   /* ---------- Calendly ---------- */
   function calendlyAnswers() {
      var a = state.answers;
      var concern = state.steps
         .filter(function (q) { return q !== Q1 && q !== Q4 && a[q.id]; })
         .map(function (q) { var o = a[q.id]; return o.calendly !== undefined ? o.calendly : o.label; })
         .filter(Boolean)
         .join(' / ');
      if (state.unsure) concern = 'Not sure / something else';
      return {
         a1: concern ? 'From the quiz: ' + concern : '',
         a3: 'EnPhysion website quiz',
         a4: PROGRAMS[state.program].name,
         a5: a.eval ? a.eval.label : ''
      };
   }

   function calendlyLink() {
      var ans = calendlyAnswers();
      var params = Object.keys(ans).map(function (k) { return k + '=' + encodeURIComponent(ans[k]); });
      params.push('utm_source=website', 'utm_campaign=journey-quiz', 'utm_content=' + state.program);
      return CALENDLY_URL + '?' + params.join('&');
   }

   function openCalendly(e) {
      track('journey_book_click', { program: state.program });
      if (window.Calendly) {
         e.preventDefault();
         Calendly.initPopupWidget({
            url: CALENDLY_URL,
            prefill: { customAnswers: calendlyAnswers() },
            utm: { utmSource: 'website', utmCampaign: 'journey-quiz', utmContent: state.program }
         });
      } // otherwise the link opens Calendly in a new tab with the same answers in the URL
   }

   function track(name, params) {
      try { if (window.gtag) gtag('event', name, params); } catch (err) { }
      try { if (window.fbq) fbq('trackCustom', name, params); } catch (err) { }
   }

   /* ---------- Actions ---------- */
   function next() {
      state.index += 1;
      if (state.index >= state.steps.length) renderResult();
      else renderQuestion();
   }

   function answer(i) {
      var q = state.steps[state.index];
      var o = q.options[i];
      history.push(snapshot());
      state.answers[q.id] = o;
      if (q === Q1) {
         state.program = o.program;
         state.unsure = !!o.unsure;
         state.steps = stepsFor(state.program, true);
      }
      if (o.screenOut) return renderScreenOut();
      next();
   }

   function start(program) {
      state = { program: program || null, unsure: false, answers: {}, steps: stepsFor(program, !program), index: 0 };
      history = [];
      renderQuestion();
   }

   root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-action]');
      if (!t) return;
      var action = t.getAttribute('data-action');
      if (action === 'start') { history = [snapshot()]; var h = history; start(); history = h; }
      else if (action === 'answer') answer(parseInt(t.getAttribute('data-i'), 10));
      else if (action === 'back') {
         restore(history.pop());
         if (state.view === 'intro') renderIntro();
         else if (state.view === 'screenout') renderScreenOut();
         else renderQuestion();
      }
      else if (action === 'switch') {
         history.push(snapshot());
         var k = t.getAttribute('data-program');
         state.program = k;
         state.unsure = false;
         state.answers = { goal: { label: PROGRAMS[k].name } };
         state.steps = stepsFor(k, false);
         state.index = 0;
         renderQuestion();
      }
      else if (action === 'restart') { history = []; state = { answers: {}, steps: [], index: 0 }; renderIntro(); }
      else if (action === 'book') openCalendly(e);
   });

   /* ---------- Start ---------- */
   var preset = new URLSearchParams(window.location.search).get('program');
   if (preset && PROGRAMS[preset]) start(preset);
   else renderIntro();
})();
