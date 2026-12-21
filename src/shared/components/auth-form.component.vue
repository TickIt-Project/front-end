<script>


export default{
  name: "auth-form",
  props: {
    resolver: Function,
    fields: Array,
    onFormSubmit: Function,
    submitButton: String,
    slack_label: String,
    // Increment it to flag the fields as wrong: red outline + shake
    errorKey: { type: Number, default: 0 },
    loading: { type: Boolean, default: false }
  },
  emits: ['slack-event'],
  data() {
    return { credentialError: false, shaking: false, shakeTimer: 0 };
  },
  watch: {
    errorKey(n) {
      if (!n) return;
      this.credentialError = true;
      // Restart the animation even if it is still running
      this.shaking = false;
      clearTimeout(this.shakeTimer);
      requestAnimationFrame(() => {
        this.shaking = true;
        this.shakeTimer = setTimeout(() => (this.shaking = false), 600);
      });
    }
  },
  methods: {
    // Typing again removes the red outline
    clearCredentialError() {
      this.credentialError = false;
    }
  },
  beforeUnmount() {
    clearTimeout(this.shakeTimer);
  }
}
</script>


<template>
    <div class="form" >
      <pv-form :resolver="resolver" @submit="onFormSubmit" class="formFields" @input="clearCredentialError">
        <pv-form-field v-for="field in fields" :key="field.name" v-slot="$field" as="section" :name="field.name" :initialValue="field.initialValue"
                       :class="{ shake: shaking }">
          <label :for="field.name">{{ field.label }}</label>
          <!-- id matches the label's "for"; name + autocomplete let browsers and password managers autofill -->
          <pv-input-text  v-if="field.type === 'text' || field.type === 'number'" :id="field.name" :name="field.name"
                          :type="field.inputType" :placeholder="field.placeholder"
                          :autocomplete="field.autocomplete" :spellcheck="field.spellcheck ?? true"
                          :autocapitalize="field.spellcheck === false ? 'off' : undefined"
                          :required="field.required" :invalid="credentialError || $field?.invalid"
                          :aria-invalid="credentialError || $field?.invalid" fluid />
          <pv-password    v-if="field.type === 'password'" :inputId="field.name" :name="field.name"
                          :inputProps="{ autocomplete: field.autocomplete, required: field.required }"
                          :placeholder="field.placeholder" :feedback="false" toggleMask fluid
                          :invalid="credentialError || $field?.invalid" />
          <pv-message     v-if="$field?.invalid" severity="error" size="small" variant="simple">{{ $field.error?.message }}</pv-message>
        </pv-form-field>
        <div class="buttons">
        <pv-button class="button" type="submit" :label="submitButton" :loading="loading" />
        <pv-button
            type="button"
            @click="$emit('slack-event')"
            severity="secondary">
          <!-- Decorative: the button text already says Slack -->
          <img src="../../assets/slack.svg" alt="" width="17" height="17">
          <span>{{slack_label}}</span>
        </pv-button>
        </div>
      </pv-form>
    </div>
</template>

<style scoped>
/* Wrong credentials: both fields shake for 0.6s (the red outline comes from :invalid) */
.shake {
  animation: shake 0.6s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
}
@keyframes shake {
  10%, 90% { transform: translateX(-1px); }
  20%, 80% { transform: translateX(2px); }
  30%, 50%, 70% { transform: translateX(-5px); }
  40%, 60% { transform: translateX(5px); }
}
@media (prefers-reduced-motion: reduce) {
  .shake { animation: none; }
}


.buttons{
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  gap: 1.5vh;
  width: 100%;
}

.button{
  display: flex;
  width: 100%;
  max-height: 40px;
}

.button p{
  margin: 0;
  padding: 0;
}

label{
  font-weight: 450;
  font-size: 15px;
  display: block;
  margin-bottom: 5px;
  color: var(--contrast-gray);
}

.formFields{
  display: flex;
  flex-direction: column;
  gap: 1.5vh;
}

.form{
  display: flex;
  width: 100%;
  flex-direction: column;
  justify-content: center;
  gap: 1rem;
}

.form pv-input-text{
  width: 100%;
}
</style>