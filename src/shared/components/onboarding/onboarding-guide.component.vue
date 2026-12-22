<script>
import { getCurrentRole, Roles } from "@/shared/navigation/role-navigation.js";

// Steps per role (2 to 5). Each one points at a real part of the screen; text in locales: onboarding.steps.<key>
// route: the screen the step needs; target: what gets the spotlight (no target, or not visible: bubble in the center)
const STEPS = {
  [Roles.EMPLOYEE]: [
    { key: 'report',   route: '/report',           target: '#site-nav a[href="/report"], .menu-toggle' },
    { key: 'form',     route: '/report',           target: '.report-form-step .formContainer' },
    { key: 'myIssues', route: '/issues/reported',  target: '.issue-table' },
    { key: 'help',     target: '.help-button' },
  ],
  [Roles.IT_MEMBER]: [
    { key: 'panel',    route: '/dashboard',        target: '.summary' },
    { key: 'take',     route: '/dashboard',        target: '.issue-row, .issue-card' },
    { key: 'assigned', target: '#site-nav a[href="/issues/assigned"], .menu-toggle' },
    { key: 'help',     target: '.help-button' },
  ],
};
STEPS[Roles.IT_HEAD] = STEPS[Roles.IT_MEMBER];

// Questions per role, answers in locales: help.faq.<key>
const FAQ = {
  [Roles.EMPLOYEE]: ['howReport', 'severity', 'location', 'statuses', 'whoSees', 'language'],
  [Roles.IT_MEMBER]: ['howTake', 'changeStatus', 'whereTaken', 'findOld', 'statuses', 'language'],
  [Roles.IT_HEAD]: ['howTake', 'changeStatus', 'whereTaken', 'findOld', 'manageUsers', 'language'],
};

const PUBLIC_ROUTES = ['/signIn', '/signUp'];
const PAD = 8;        // room around the highlighted zone
const GAP = 14;       // distance between the zone and the bubble
const BUBBLE_W = 340;
const doneKey = (userId) => `tickit.onboarding.done.${userId}`;
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/**
 * First-time tutorial (once per user on this browser): the screen goes dark and only the part
 * each step talks about stays lit, with a small bubble that explains it.
 * Also the help button, bottom left, with the frequently asked questions and a way to replay the tutorial.
 */
export default {
  name: "onboarding-guide",
  data() {
    return {
      role: null,
      userId: null,
      tourVisible: false,
      faqVisible: false,
      index: 0,
      hole: null,          // { top, left, width, height } of the lit zone, null = no zone
      bubble: { top: 0, left: 0, place: 'center' },
      token: 0,            // cancels a step that is still looking for its target
    };
  },
  computed: {
    signedIn() {
      return !!this.role && !!this.userId && !PUBLIC_ROUTES.includes(this.$route.path);
    },
    steps() {
      return STEPS[this.role] ?? [];
    },
    step() {
      return this.steps[this.index];
    },
    isLast() {
      return this.index === this.steps.length - 1;
    },
    faq() {
      return FAQ[this.role] ?? [];
    },
    holeStyle() {
      const h = this.hole;
      return h ? { top: h.top + 'px', left: h.left + 'px', width: h.width + 'px', height: h.height + 'px' } : null;
    },
    bubbleStyle() {
      return this.bubble.place === 'center' ? null : { top: this.bubble.top + 'px', left: this.bubble.left + 'px' };
    }
  },
  watch: {
    // Sign-in and sign-out change the session without reloading the app
    '$route.path': { immediate: true, handler() { this.refresh(); } }
  },
  mounted() {
    window.addEventListener('resize', this.place);
    window.addEventListener('scroll', this.place, true);
    window.addEventListener('keydown', this.onKey);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.place);
    window.removeEventListener('scroll', this.place, true);
    window.removeEventListener('keydown', this.onKey);
  },
  methods: {
    refresh() {
      this.role = getCurrentRole();
      this.userId = localStorage.getItem('user_id');
      if (!this.signedIn) {
        this.tourVisible = false;
        this.faqVisible = false;
        return;
      }
      if (!this.tourVisible && this.steps.length && !localStorage.getItem(doneKey(this.userId))) this.startTour();
    },
    startTour() {
      this.faqVisible = false;
      this.tourVisible = true;
      this.show(0);
    },
    // Go to the step's screen, wait for its zone to be drawn, then light it
    async show(i) {
      const token = ++this.token;
      this.index = i;
      this.hole = null;
      this.bubble = { top: 0, left: 0, place: 'center' };
      const step = this.steps[i];
      if (step.route && this.$route.path !== step.route) await this.$router.push(step.route);
      let el = null;
      for (let n = 0; n < 40 && token === this.token; n++) {   // up to ~6 s (data may still be loading)
        el = this.findTarget(step);
        if (el && !document.querySelector('.p-skeleton')) break;
        await sleep(150);
      }
      if (token !== this.token) return;
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'instant' });
        await sleep(50);
      }
      this.place();
      this.$nextTick(() => this.$refs.bubble?.focus());
    },
    findTarget(step) {
      if (!step?.target) return null;
      // First one that is on screen: on phones the tabs live in the menu, so the menu button gets the spotlight
      return [...document.querySelectorAll(step.target)].find(el => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      }) ?? null;
    },
    // Lit zone around the target, bubble below it (or above, when there is no room)
    place() {
      if (!this.tourVisible) return;
      const el = this.findTarget(this.step);
      if (!el) {
        this.hole = null;
        this.bubble = { top: 0, left: 0, place: 'center' };
        return;
      }
      const r = el.getBoundingClientRect();
      const vw = window.innerWidth, vh = window.innerHeight;
      const top = Math.max(r.top - PAD, 4), left = Math.max(r.left - PAD, 4);
      const hole = { top, left,
        width: Math.min(r.right + PAD, vw - 4) - left,
        height: Math.min(r.bottom + PAD, vh - 4) - top };
      this.hole = hole;
      const width = Math.min(BUBBLE_W, vw - 24);
      const bubbleH = this.$refs.bubble?.offsetHeight || 220;
      const below = hole.top + hole.height + GAP;
      const above = hole.top - GAP - bubbleH;
      const clampTop = (t) => Math.min(Math.max(t, 12), vh - bubbleH - 12);
      const centeredLeft = Math.min(Math.max(hole.left + hole.width / 2 - width / 2, 12), vw - width - 12);
      const sideTop = clampTop(hole.top + hole.height / 2 - bubbleH / 2);
      let bubble;
      if (below + bubbleH <= vh - 12) bubble = { top: below, left: centeredLeft, place: 'below' };
      else if (above >= 12) bubble = { top: above, left: centeredLeft, place: 'above' };
      // Tall zones: beside them when there is room, otherwise over their bottom edge
      else if (hole.left + hole.width + GAP + width <= vw - 12) bubble = { top: sideTop, left: hole.left + hole.width + GAP, place: 'right' };
      else if (hole.left - GAP - width >= 12) bubble = { top: sideTop, left: hole.left - GAP - width, place: 'left' };
      else bubble = { top: clampTop(vh - bubbleH - 12), left: centeredLeft, place: 'inside' };
      this.bubble = bubble;
    },
    // Skipping counts as seen: the tutorial does not come back on its own
    finishTour() {
      this.token++;
      localStorage.setItem(doneKey(this.userId), '1');
      this.tourVisible = false;
      this.hole = null;
    },
    next() {
      if (this.isLast) this.finishTour();
      else this.show(this.index + 1);
    },
    back() {
      if (this.index > 0) this.show(this.index - 1);
    },
    onKey(e) {
      if (!this.tourVisible) return;
      if (e.key === 'Escape') this.finishTour();
      else if (e.key === 'ArrowRight') this.next();
      else if (e.key === 'ArrowLeft') this.back();
    },
    // Last step: close the tutorial and open the questions
    openFaqFromTour() {
      this.finishTour();
      this.faqVisible = true;
    }
  }
}
</script>

<template>
  <template v-if="signedIn">
    <!-- Help: always at the bottom left -->
    <button type="button" class="help-button" :class="{ lit: tourVisible && step?.key === 'help' }"
            @click="faqVisible = true" :aria-label="$t('help.button')">
      <i class="pi pi-question-circle" aria-hidden="true"></i>
      <span class="help-label">{{ $t('help.button') }}</span>
    </button>

    <!-- Tutorial: dark screen, one lit zone, one bubble -->
    <teleport to="body">
      <div v-if="tourVisible && step" class="tour-layer">
        <!-- Catches every click, so the page cannot be used while the tutorial is open -->
        <div class="tour-blocker" :class="{ dim: !hole }" @click.self="() => {}"></div>
        <div v-if="hole" class="tour-hole" :style="holeStyle" aria-hidden="true"></div>

        <div ref="bubble" class="tour-bubble" :class="`place-${bubble.place}`" :style="bubbleStyle"
             role="dialog" aria-modal="true" :aria-labelledby="`tour-title-${index}`" tabindex="-1">
          <p class="tour-count tabular">{{ $t('onboarding.stepOf', { n: index + 1, total: steps.length }) }}</p>
          <h2 class="tour-title" :id="`tour-title-${index}`">{{ $t(`onboarding.steps.${step.key}.title`) }}</h2>
          <p class="tour-text">{{ $t(`onboarding.steps.${step.key}.text`) }}</p>

          <div class="dots" aria-hidden="true">
            <span v-for="(s, i) in steps" :key="s.key" :class="{ on: i === index }"></span>
          </div>

          <div class="tour-actions">
            <button v-if="!isLast" type="button" class="link" @click="finishTour">{{ $t('onboarding.skip') }}</button>
            <button v-else type="button" class="link" @click="openFaqFromTour">{{ $t('onboarding.openFaq') }}</button>
            <span class="spacer"></span>
            <pv-button v-if="index > 0" size="small" :label="$t('onboarding.back')" severity="secondary" variant="outlined" @click="back" />
            <pv-button size="small" :label="$t(isLast ? 'onboarding.finish' : 'onboarding.next')" @click="next" />
          </div>
        </div>
      </div>
    </teleport>

    <!-- Frequently asked questions -->
    <pv-dialog v-model:visible="faqVisible" modal :header="$t('help.title')"
               :style="{ width: '38rem' }" :breakpoints="{ '575px': '94vw' }">
      <p class="faq-intro">{{ $t('help.intro') }}</p>
      <div class="faq">
        <details v-for="(q, i) in faq" :key="q" :open="i === 0">
          <summary>{{ $t(`help.faq.${q}.q`) }}</summary>
          <p>{{ $t(`help.faq.${q}.a`) }}</p>
        </details>
      </div>
      <template #footer>
        <pv-button icon="pi pi-play" :label="$t('help.replay')" variant="outlined" @click="startTour" />
        <pv-button :label="$t('common.cancel')" @click="faqVisible = false" />
      </template>
    </pv-dialog>
  </template>
</template>

<style scoped>
.help-button {
  position: fixed;
  left: 1.25rem;
  bottom: 1.25rem;
  z-index: 900;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 999px;
  background: #1F5F99;
  color: #FFFFFF;
  font: inherit;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 8px 20px -6px rgba(31, 95, 153, 0.6);
  transition: background 0.15s, transform 0.15s;
}
.help-button:hover {
  background: #1A4F80;
  transform: translateY(-1px);
}
.help-button:focus-visible {
  outline: 3px solid #F0A274;
  outline-offset: 2px;
}
.help-button .pi {
  font-size: 1.05rem;
}
@media (max-width: 640px) {
  .help-label { display: none; }
  .help-button { padding: 0.75rem; left: 1rem; bottom: 1rem; }
}

/* ---- Tutorial ---- */
.tour-layer {
  position: fixed;
  inset: 0;
  z-index: 2000;
}
.tour-blocker {
  position: absolute;
  inset: 0;
}
/* No zone to light: the whole screen goes dark */
.tour-blocker.dim {
  background: rgba(0, 0, 0, 0.5);
}
/* The lit zone: its huge shadow is the 50% black that covers the rest of the screen */
.tour-hole {
  position: fixed;
  border-radius: 10px;
  box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
  outline: 2px solid #FFFFFF;
  pointer-events: none;
  transition: top 0.2s ease, left 0.2s ease, width 0.2s ease, height 0.2s ease;
}
.tour-bubble {
  position: fixed;
  width: min(340px, calc(100vw - 24px));
  box-sizing: border-box;
  padding: 1rem 1.1rem 0.9rem;
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 18px 40px -12px rgba(0, 0, 0, 0.45);
  color: var(--ink);
  outline: none;
}
.tour-bubble.place-center {
  top: 50%;
  left: 50%;
  translate: -50% -50%;
}
/* Small arrow toward the lit zone */
.tour-bubble.place-below::before,
.tour-bubble.place-above::before {
  content: "";
  position: absolute;
  left: calc(50% - 7px);
  width: 14px;
  height: 14px;
  background: #FFFFFF;
  rotate: 45deg;
}
.tour-bubble.place-below::before { top: -7px; }
.tour-bubble.place-above::before { bottom: -7px; }
.tour-bubble.place-right::before,
.tour-bubble.place-left::before {
  content: "";
  position: absolute;
  top: calc(50% - 7px);
  width: 14px;
  height: 14px;
  background: #FFFFFF;
  rotate: 45deg;
}
.tour-bubble.place-right::before { left: -7px; }
.tour-bubble.place-left::before { right: -7px; }
.tour-count {
  margin: 0 0 0.2rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #1F5F99;
}
.tour-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 650;
}
.tour-text {
  margin: 0.35rem 0 0;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.5;
}
.dots {
  display: flex;
  gap: 0.35rem;
  margin: 0.8rem 0 0;
}
.dots span {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #D6E4F2;
  transition: width 0.15s, background 0.15s;
}
.dots span.on {
  width: 20px;
  background: #1F5F99;
}
.tour-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.75rem;
}
.spacer {
  flex: 1;
}
.link {
  border: none;
  background: none;
  padding: 0.25rem 0;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
}
.link:hover {
  color: #1F5F99;
  text-decoration: underline;
}
.link:focus-visible {
  outline: 2px solid #1F5F99;
  outline-offset: 2px;
}

.faq-intro {
  margin: 0 0 1rem;
  color: var(--muted);
}
.faq {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.faq details {
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 0.75rem 1rem;
}
.faq details[open] {
  border-color: #B9D2EC;
  background: #F7FAFD;
}
.faq summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--ink);
}
.faq summary::marker {
  color: #1F5F99;
}
.faq details p {
  margin: 0.5rem 0 0;
  color: var(--muted);
  line-height: 1.55;
}

@media (prefers-reduced-motion: reduce) {
  .help-button, .dots span, .tour-hole { transition: none; }
}
</style>
