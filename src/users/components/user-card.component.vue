<script lang="ts">
import i18n from "@/i18n.js";
import { applyLocale, SUPPORTED_LOCALES } from "@/shared/services/locale.js";
import {defineComponent} from 'vue'

// Bar widths (px) for the decorative barcode; 0 = gap
const BARS = [2, 1, 3, 0, 2, 4, 0, 1.5, 3, 1, 2, 0, 3, 1, 1.5, 2, 4, 0, 2, 1, 3, 1.5, 2, 0, 3, 2];

/**
 * Profile shown as an office ID badge hanging from a lanyard.
 * Name and email are edited in place; the password in a dialog.
 */
export default defineComponent({
  name: "user-card",
  props: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    role: { type: String, default: '' },        // system role, e.g. IT_HEAD
    jobTitle: { type: String, default: '' },    // company role, e.g. Admin
    company: { type: String, default: '' },
    profileImage: { type: String, default: '' },
    saving: { type: Boolean, default: false }
  },
  emits: ['update:profileImage', 'save-profile', 'change-password', 'change-photo'],
  data() {
    return {
      locales: SUPPORTED_LOCALES,
      bars: BARS,
      editing: false,
      localName: this.name,
      localEmail: this.email,
      formError: '',
      passwordVisible: false,
      passwords: { current: '', next: '', confirm: '' },
      passwordError: '',
      toast: '',
      toastTimer: 0 as number
    };
  },
  computed: {
    roleLabel(): string {
      return this.role ? this.$t(`user.badge.roles.${this.role}`, this.role.replace('_', ' ')) : '';
    }
  },
  watch: {
    name(val) { if (!this.editing) this.localName = val; },
    email(val) { if (!this.editing) this.localEmail = val; }
  },
  methods: {
    setLanguage(code: string) {
      applyLocale(i18n, code);
    },
    triggerUpload() {
      (this.$refs.fileInput as HTMLInputElement).click();
    },
    onFileSelected(event: Event) {
      const input = event.target as HTMLInputElement;
      const file = input.files?.[0];
      if (!file) return;
      const previous = this.profileImage;
      // Show the new photo right away; roll back if the upload fails
      this.$emit('update:profileImage', URL.createObjectURL(file));
      this.$emit('change-photo', file, (ok: boolean) => {
        if (ok) {
          this.showToast(this.$t('user.badge.photoSaved'));
        } else {
          this.$emit('update:profileImage', previous);
          this.showToast(this.$t('user.badge.errors.save'));
        }
      });
      input.value = '';
    },

    startEdit() {
      this.localName = this.name;
      this.localEmail = this.email;
      this.formError = '';
      this.editing = true;
      this.$nextTick(() => (this.$refs.nameInput as HTMLInputElement)?.focus());
    },
    cancelEdit() {
      this.editing = false;
      this.formError = '';
    },
    saveEdit() {
      const name = this.localName.trim();
      const email = this.localEmail.trim();
      if (name.length < 3) { this.formError = this.$t('user.badge.errors.name'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { this.formError = this.$t('user.badge.errors.email'); return; }
      this.formError = '';
      // The page saves and calls back with the result
      this.$emit('save-profile', { name, email }, (ok: boolean, message?: string) => {
        if (ok) {
          this.editing = false;
          this.showToast(this.$t('user.badge.saved'));
        } else {
          this.formError = message ?? this.$t('user.badge.errors.save');
        }
      });
    },

    openPassword() {
      this.passwords = { current: '', next: '', confirm: '' };
      this.passwordError = '';
      this.passwordVisible = true;
    },
    savePassword() {
      const p = this.passwords;
      if (p.next.length < 8) { this.passwordError = this.$t('user.badge.errors.short'); return; }
      if (p.next !== p.confirm) { this.passwordError = this.$t('user.badge.errors.mismatch'); return; }
      if (p.next === p.current) { this.passwordError = this.$t('user.badge.errors.same'); return; }
      this.$emit('change-password', { oldPassword: p.current, newPassword: p.next }, (error?: string) => {
        if (error) {
          this.passwordError = error;
        } else {
          this.passwordVisible = false;
          this.showToast(this.$t('user.badge.passwordSaved'));
        }
      });
    },

    showToast(message: string) {
      clearTimeout(this.toastTimer);
      this.toast = message;
      this.toastTimer = window.setTimeout(() => (this.toast = ''), 2800);
    }
  },
  beforeUnmount() {
    clearTimeout(this.toastTimer);
  }
});
</script>

<template>
  <!-- Toast -->
  <div class="toast" :class="{ show: toast }" role="status" aria-live="polite">
    <span class="toast-icon" aria-hidden="true"><i class="pi pi-check"></i></span>
    <span>{{ toast }}</span>
  </div>

  <!-- Change password -->
  <pv-dialog v-model:visible="passwordVisible" modal :header="$t('user.badge.changePassword')" :style="{ width: '26rem' }">
    <form class="password-form" @submit.prevent="savePassword">
      <label for="pw-current">{{ $t('user.badge.currentPassword') }}</label>
      <pv-password v-model="passwords.current" inputId="pw-current" :feedback="false" toggleMask fluid
                   :inputProps="{ autocomplete: 'current-password', required: true }" />
      <label for="pw-new">{{ $t('user.badge.newPassword') }}</label>
      <pv-password v-model="passwords.next" inputId="pw-new" :feedback="false" toggleMask fluid
                   :inputProps="{ autocomplete: 'new-password', required: true, minlength: 8 }" />
      <label for="pw-confirm">{{ $t('user.badge.confirmPassword') }}</label>
      <pv-password v-model="passwords.confirm" inputId="pw-confirm" :feedback="false" toggleMask fluid
                   :inputProps="{ autocomplete: 'new-password', required: true }" />
      <p v-if="passwordError" class="error" role="alert">{{ passwordError }}</p>
      <div class="password-actions">
        <pv-button type="button" :label="$t('user.badge.cancel')" severity="secondary" variant="text" @click="passwordVisible = false" />
        <pv-button type="submit" :label="$t('user.badge.save')" :loading="saving" />
      </div>
    </form>
  </pv-dialog>

  <main class="stage">
    <div class="stage-grid" aria-hidden="true"></div>
    <div class="stage-glow" aria-hidden="true"></div>

    <!-- Lanyard, swivel and clip (decorative) -->
    <div class="lanyard" aria-hidden="true">
      <div class="strap"><span>TickIT</span></div>
      <div class="ring"></div>
      <div class="swivel"></div>
      <div class="clip"><span class="clip-top"></span><span class="clip-jaw"><span></span></span><span class="clip-base"></span></div>
    </div>

    <!-- Acrylic holder -->
    <div class="holder">
      <div class="slot" aria-hidden="true"><span></span></div>
      <div class="notch" aria-hidden="true"></div>

      <!-- PVC card -->
      <article class="pvc" :aria-label="name">
        <div class="sheen" aria-hidden="true"></div>

        <header class="pvc-head">
          <div class="org">
            <span class="live-dot" aria-hidden="true"></span>
            <span class="org-name">{{ company || 'TickIT' }}</span>
          </div>
          <span v-if="roleLabel" class="role-pill">{{ roleLabel }}</span>
        </header>

        <div class="identity">
          <button type="button" class="photo" :aria-label="$t('user.changePhoto')" @click="triggerUpload">
            <img v-if="profileImage" :src="profileImage" alt="" width="136" height="136">
            <i v-else class="pi pi-user" aria-hidden="true"></i>
            <span class="photo-overlay" aria-hidden="true"><i class="pi pi-camera"></i></span>
          </button>
          <input ref="fileInput" type="file" accept="image/*" hidden @change="onFileSelected">

          <h1 v-if="!editing" class="display-name">{{ name }}</h1>
          <label v-else class="sr-only" for="badge-name">{{ $t('user.fields.name') }}</label>
          <input v-if="editing" id="badge-name" ref="nameInput" v-model="localName" class="name-input"
                 type="text" autocomplete="name" @keydown.esc="cancelEdit">

          <p v-if="jobTitle || company" class="subtitle">
            <span v-if="jobTitle">{{ jobTitle }}</span>
            <span v-if="jobTitle && company" class="sep" aria-hidden="true">•</span>
            <span v-if="company" class="dept">{{ company }}</span>
          </p>
        </div>

        <dl class="details">
          <div class="detail">
            <dt>{{ $t('user.badge.username') }}</dt>
            <dd>{{ editing ? localName : name }}</dd>
          </div>
          <div class="detail">
            <dt><label v-if="editing" for="badge-email">{{ $t('user.fields.email') }}</label><template v-else>{{ $t('user.fields.email') }}</template></dt>
            <dd>
              <input v-if="editing" id="badge-email" v-model="localEmail" class="field-input" type="email"
                     autocomplete="email" spellcheck="false" @keydown.esc="cancelEdit">
              <template v-else>{{ email }}</template>
            </dd>
          </div>
        </dl>
        <p v-if="formError" class="error" role="alert">{{ formError }}</p>

        <div class="actions">
          <template v-if="!editing">
            <button type="button" class="btn btn-primary" @click="startEdit">
              <i class="pi pi-pencil" aria-hidden="true"></i>{{ $t('user.badge.editProfile') }}
            </button>
            <button type="button" class="btn" @click="openPassword">
              <i class="pi pi-lock" aria-hidden="true"></i>{{ $t('user.badge.changePassword') }}
            </button>
          </template>
          <template v-else>
            <button type="button" class="btn btn-save" :disabled="saving" @click="saveEdit">
              <i :class="saving ? 'pi pi-spin pi-spinner' : 'pi pi-check'" aria-hidden="true"></i>{{ $t('user.badge.save') }}
            </button>
            <button type="button" class="btn btn-cancel" @click="cancelEdit">
              <i class="pi pi-times" aria-hidden="true"></i>{{ $t('user.badge.cancel') }}
            </button>
          </template>
        </div>

        <!-- UI language -->
        <div class="lang" role="group" :aria-label="$t('user.badge.language')">
          <span class="lang-label"><i class="pi pi-globe" aria-hidden="true"></i>{{ $t('user.badge.language') }}</span>
          <div class="lang-switch">
            <button v-for="code in locales" :key="code" type="button" class="lang-option"
                    :class="{ active: $i18n.locale === code }" :aria-pressed="$i18n.locale === code"
                    :lang="code" @click="setLanguage(code)">
              {{ $t('user.badge.languages.' + code) }}
            </button>
          </div>
        </div>

        <!-- Chip + barcode (decorative) -->
        <div class="card-foot" aria-hidden="true">
          <div class="chip"><span class="chip-h"></span><span class="chip-v l"></span><span class="chip-v r"></span><span class="chip-pad"></span></div>
          <div class="barcode">
            <span v-for="(w, i) in bars" :key="i" :style="{ width: w + 'px', background: w ? undefined : 'transparent' }"></span>
          </div>
        </div>
      </article>
    </div>
    <div class="stage-spacer" aria-hidden="true"></div>
  </main>
</template>

<style scoped>
/* ---------- Palette from the badge design ---------- */
.stage {
  --navy-800: #1b3554;
  --navy-900: #14273d;
  --navy-950: #0d1927;
  font-family: "Plus Jakarta Sans", "Inter", sans-serif;
  position: relative;
  /* Exactly the space under the 56px header: the page does not scroll */
  height: calc(100dvh - 56px);
  min-height: 560px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 1rem clamp(12px, 3vh, 40px);
  box-sizing: border-box;
  overflow: hidden;
  background: radial-gradient(circle at 50% 18%, rgba(56, 189, 248, 0.08) 0%, rgba(30, 41, 59, 0.6) 45%, #0b1120 100%), #020617;
  color: #1e293b;
}
/* Use the badge font everywhere except the PrimeIcons glyphs */
.stage *:not(.pi) {
  font-family: inherit;
}
.stage-grid {
  position: absolute;
  inset: 0;
  opacity: 0.2;
  background-image: radial-gradient(#94a3b8 1px, transparent 1px);
  background-size: 28px 28px;
  pointer-events: none;
}
.stage-glow {
  position: absolute;
  top: 25%;
  left: 50%;
  width: 600px;
  height: 600px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: rgba(59, 130, 246, 0.1);
  filter: blur(64px);
  pointer-events: none;
}

/* ---------- Lanyard ---------- */
.lanyard {
  position: relative;
  z-index: 20;
  flex: 1 1 0;
  min-height: 90px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.strap {
  position: relative;
  flex: 1 1 auto;
  width: 48px;
  min-height: 60px;
  background: var(--navy-900);
  border-inline: 2px solid var(--navy-800);
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  display: grid;
  place-items: center;
  overflow: hidden;
}
.strap::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.2;
  background-image: radial-gradient(#94a3b8 1px, transparent 1px);
  background-size: 4px 4px;
}
.strap::after {
  content: '';
  position: absolute;
  inset: 0 4px;
  border-inline: 2px solid rgba(59, 130, 246, 0.2);
}
.strap span {
  position: relative;
  margin-top: auto;
  margin-bottom: 18px;
  transform: rotate(90deg);
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #cbd5e1;
  opacity: 0.8;
}
.ring {
  width: 24px;
  height: 12px;
  margin-top: -4px;
  border-radius: 999px;
  border: 2px solid #cbd5e1;
  background: linear-gradient(#e2e8f0, #94a3b8);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}
.swivel {
  width: 12px;
  height: 16px;
  margin-top: -2px;
  border: 1px solid #94a3b8;
  border-radius: 2px;
  background: linear-gradient(90deg, #94a3b8, #e2e8f0, #64748b);
}
.clip {
  z-index: 30;
  width: 32px;
  height: 28px;
  margin-top: -2px;
  padding: 2px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  border: 1px solid #94a3b8;
  border-radius: 6px;
  background: linear-gradient(#e2e8f0, #f1f5f9, #cbd5e1);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4);
}
.clip-top { width: 20px; height: 4px; border-radius: 999px; background: #94a3b8; }
.clip-jaw {
  width: 16px; height: 12px; display: grid; place-items: center;
  border: 1px solid #64748b; border-radius: 2px;
  background: linear-gradient(to top, #94a3b8, #e2e8f0);
}
.clip-jaw span { width: 8px; height: 4px; border-radius: 999px; background: #475569; }
.clip-base { width: 24px; height: 6px; border-radius: 0 0 2px 2px; background: #64748b; }

/* ---------- Acrylic holder ---------- */
.holder {
  position: relative;
  z-index: 30;
  width: 100%;
  max-width: 448px;
  margin-top: -8px;
  padding: 12px;
  box-sizing: border-box;
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow:
    0 30px 60px -15px rgba(0, 0, 0, 0.65),
    0 0 0 1.5px rgba(255, 255, 255, 0.45),
    inset 0 1px 3px rgba(255, 255, 255, 0.8),
    inset 0 -2px 5px rgba(0, 0, 0, 0.25);
  transition: transform 0.3s;
}
.holder {
  flex: none;
}
/* Grows like the lanyard: on tall screens (4K) the badge ends up centred, with the strap still reaching the header */
.stage-spacer {
  flex: 1 1 0;
  max-height: 50vh;
}
.slot {
  display: flex;
  justify-content: center;
  padding: 4px 0 10px;
}
.slot span {
  width: 64px;
  height: 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  background: rgba(15, 23, 42, 0.6);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.4), inset 0 0 0 6px rgba(0, 0, 0, 0.15);
}
.notch {
  position: absolute;
  right: -4px;
  top: 96px;
  width: 8px;
  height: 32px;
  border-radius: 6px 0 0 6px;
  background: rgba(255, 255, 255, 0.2);
  border-left: 1px solid rgba(255, 255, 255, 0.4);
}

/* ---------- PVC card ---------- */
.pvc {
  position: relative;
  overflow: hidden;
  padding: 28px;
  border-radius: 20px;
  border: 1px solid rgba(226, 232, 240, 0.9);
  background: linear-gradient(175deg, #ffffff 0%, #fbfcfe 65%, #f1f5f9 100%);
  box-shadow:
    0 4px 12px rgba(15, 23, 42, 0.12),
    inset 0 1px 1px rgba(255, 255, 255, 0.95),
    inset 0 -1px 2px rgba(0, 0, 0, 0.04);
}
.sheen {
  position: absolute;
  right: -80px;
  top: -80px;
  width: 288px;
  height: 288px;
  transform: rotate(12deg);
  background: linear-gradient(to bottom left, rgba(255, 255, 255, 0.6), transparent 60%);
  pointer-events: none;
}

.pvc-head {
  position: relative;
  z-index: 1;
  margin: -28px -28px 0;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  overflow: hidden;
  border-radius: 18px 18px 0 0;
  border-bottom: 2px solid var(--navy-800);
  background: var(--navy-900);
  color: #fff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
.pvc-head::before {
  content: '';
  position: absolute;
  inset: 0;
  opacity: 0.15;
  background-image: radial-gradient(#38bdf8 1px, transparent 1px);
  background-size: 8px 8px;
  pointer-events: none;
}
.org {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.live-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #34d399;
  animation: pulse 2s ease-in-out infinite;
}
@keyframes pulse {
  50% { opacity: 0.45; }
}
.org-name {
  font-size: 0.75rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}
.role-pill {
  position: relative;
  padding: 2px 10px;
  border-radius: 6px;
  border: 1px solid rgba(96, 165, 250, 0.4);
  background: #2563eb;
  font-family: "Space Grotesk", monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.05em;
  white-space: nowrap;
}

/* ---------- Identity ---------- */
.identity {
  position: relative;
  z-index: 1;
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
.photo {
  position: relative;
  width: 144px;
  height: 144px;
  padding: 4px;
  border: 2px solid #e2e8f0;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  overflow: hidden;
}
.photo img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}
.photo > .pi-user {
  font-size: 3rem;
  color: #94a3b8;
}
.photo-overlay {
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgba(13, 25, 39, 0.5);
  color: #fff;
  font-size: 1.5rem;
  opacity: 0;
  transition: opacity 0.2s;
}
.photo:hover .photo-overlay,
.photo:focus-visible .photo-overlay {
  opacity: 1;
}
.photo:focus-visible {
  outline: 2px solid var(--navy-800);
  outline-offset: 3px;
}
.display-name {
  margin: 16px 0 0;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--navy-950);
}
.name-input {
  margin-top: 16px;
  width: 13rem;
  padding: 4px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1.25rem;
  font-weight: 800;
  text-align: center;
  color: var(--navy-950);
  background: #fff;
}
.subtitle {
  margin: 6px 0 0;
  display: flex;
  gap: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #475569;
}
.sep { color: #cbd5e1; }
.dept { font-weight: 500; color: #64748b; }

/* ---------- Details ---------- */
.details {
  position: relative;
  z-index: 1;
  margin: 24px 0 0;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  border: 1px solid rgba(226, 232, 240, 0.6);
  border-radius: 16px;
  background: rgba(248, 250, 252, 0.8);
}
.detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 8px;
  border-bottom: 1px solid rgba(226, 232, 240, 0.6);
}
.detail dt {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #94a3b8;
}
.detail dd {
  margin: 0;
  min-width: 0;
  overflow-wrap: anywhere;
  text-align: right;
  font-size: 0.875rem;
  font-weight: 600;
  color: #0f172a;
}
.field-input {
  width: 13rem;
  padding: 4px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 0.875rem;
  font-weight: 600;
  text-align: right;
  color: #0f172a;
  background: #fff;
}
.name-input:focus,
.field-input:focus {
  outline: 2px solid var(--navy-800);
  outline-offset: 1px;
  border-color: var(--navy-800);
}
.error {
  position: relative;
  z-index: 1;
  margin: 10px 0 0;
  font-size: 0.8rem;
  font-weight: 600;
  color: #b91c1c;
}

/* ---------- Language ---------- */
.lang {
  position: relative;
  z-index: 1;
  margin-top: 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.lang-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}
.lang-label .pi { font-size: 0.8rem; }
.lang-switch {
  display: inline-flex;
  padding: 2px;
  border-radius: 10px;
  background: #f1f5f9;
}
.lang-option {
  border: 0;
  background: transparent;
  border-radius: 8px;
  padding: 5px 12px;
  font-size: 0.75rem;
  font-weight: 700;
  color: #64748b;
  cursor: pointer;
}
.lang-option:hover { color: #334155; }
.lang-option.active { background: #1F5F99; color: #fff; box-shadow: 0 1px 3px rgba(31, 95, 153, 0.35); }
.lang-option:focus-visible { outline: 2px solid var(--navy-800); outline-offset: 1px; }

/* ---------- Actions ---------- */
.actions {
  position: relative;
  z-index: 1;
  margin-top: 16px;
  padding-top: 12px;
  display: flex;
  gap: 10px;
  border-top: 1px solid #f1f5f9;
}
.btn {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: #fff;
  font-size: 0.75rem;
  font-weight: 700;
  color: #334155;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: background 0.15s, box-shadow 0.15s, transform 0.1s;
}
.btn .pi { font-size: 0.8rem; }
.btn:hover { background: #f8fafc; box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08); }
.btn:active { transform: scale(0.98); }
.btn:focus-visible { outline: 2px solid var(--navy-800); outline-offset: 2px; }
.btn-primary { color: var(--navy-900); border-color: rgba(203, 213, 225, 0.9); }
.btn-save { color: #fff; background: #059669; border-color: #059669; }
.btn-save:hover { background: #047857; }
.btn-save:disabled { opacity: 0.7; cursor: progress; }
.btn-cancel { flex: 0 0 auto; color: #475569; background: rgba(226, 232, 240, 0.8); border-color: transparent; }
.btn-cancel:hover { background: #cbd5e1; }

/* ---------- Chip + barcode ---------- */
.card-foot {
  position: relative;
  z-index: 1;
  margin-top: 16px;
  padding-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-top: 1px solid #f1f5f9;
}
.chip {
  position: relative;
  width: 48px;
  height: 40px;
  border: 1px solid rgba(217, 119, 6, 0.4);
  border-radius: 8px;
  background: linear-gradient(135deg, #e6ca65 0%, #caa437 50%, #ecd889 100%);
  box-shadow: inset 0 1px 2px rgba(255, 255, 255, 0.7), inset 0 -1px 2px rgba(0, 0, 0, 0.3), 0 2px 4px rgba(0, 0, 0, 0.1);
}
.chip-h { position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: rgba(146, 64, 14, 0.4); }
.chip-v { position: absolute; top: 0; bottom: 0; width: 1px; background: rgba(146, 64, 14, 0.4); }
.chip-v.l { left: 33%; }
.chip-v.r { right: 33%; }
.chip-pad {
  position: absolute; left: 50%; top: 50%; width: 14px; height: 12px;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(146, 64, 14, 0.4); border-radius: 2px;
  background: rgba(253, 230, 138, 0.2);
}
.barcode {
  height: 36px;
  display: flex;
  align-items: stretch;
  gap: 2px;
  opacity: 0.8;
}
.barcode span {
  background: #0f172a;
  border-radius: 1px;
}

/* ---------- Toast ---------- */
.toast {
  position: fixed;
  top: 80px;
  right: 24px;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border: 1px solid #334155;
  border-radius: 12px;
  background: #0f172a;
  color: #fff;
  font-family: "Plus Jakarta Sans", "Inter", sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  opacity: 0;
  transform: translateY(-20px);
  pointer-events: none;
  transition: opacity 0.3s, transform 0.3s;
}
.toast.show {
  opacity: 1;
  transform: none;
}
.toast-icon {
  width: 20px;
  height: 20px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
  font-size: 0.65rem;
}

/* ---------- Password dialog ---------- */
.password-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.password-form label {
  margin-top: 8px;
  font-size: 0.85rem;
  font-weight: 600;
}
.password-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

/* Shorter screens: tighten the badge so it still fits without scrolling */
@media (max-height: 860px) {
  .pvc { padding: 22px; }
  .pvc-head { margin: -22px -22px 0; padding: 14px 18px; }
  .identity { margin-top: 16px; }
  .photo { width: 112px; height: 112px; }
  .display-name, .name-input { margin-top: 10px; }
  .display-name { font-size: 1.3rem; }
  .details { margin-top: 16px; padding: 12px 14px; gap: 10px; }
  .actions { margin-top: 12px; padding-top: 10px; }
  .card-foot { margin-top: 12px; padding-top: 10px; }
  .chip { width: 40px; height: 32px; }
  .barcode { height: 28px; }
}
@media (max-height: 720px) {
  .photo { width: 88px; height: 88px; }
  .card-foot { display: none; }
}

@media (prefers-reduced-motion: reduce) {
  .live-dot { animation: none; }
  .toast { transition: none; }
}
</style>

<style>
/* Profile page: dark canvas under the badge, also when the browser overscrolls */
body:has(.stage) {
  background: #020617;
}
</style>
