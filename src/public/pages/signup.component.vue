<script lang="ts">
import {defineComponent} from 'vue'
import ParallaxDecoration from "@/public/components/parallax-decoration.component.vue";
import NavHeader from "@/public/components/nav-header.component.vue";
import AuthForm from "@/shared/components/auth-form.component.vue";
import { AuthService } from "@/public/services/auth-api.service.js";

//resolver
import {zodResolver} from "@primevue/forms/resolvers/zod";
import {z} from "zod";

export default defineComponent({
  name: "signup",
  components: {AuthForm, NavHeader, ParallaxDecoration},
  data() {
    return {
      resolver: zodResolver(
          z.object({
            email: z
                .email({ message: this.$t('auth.signup.messages.email') }),
            name: z.string().trim().min(3, { message: this.$t('auth.signup.messages.name.min') }).max(40, { message: this.$t('auth.signup.messages.name.max') }),
            // The company code has exactly 7 letters and digits (e.g. TAND495)
            companyId: z.string().trim().regex(/^[A-Za-z0-9]{7}$/, { message: this.$t('auth.signup.messages.companyId') }),
            password: z.string().min(8, { message: this.$t('auth.signup.messages.password') }),
          })
      ),
      /**
       * @property {Array<Object>} fields
       * @description Defines the structure of form fields to be rendered dynamically
       */
      fields: [
        { name: 'name',       label: this.$t('auth.labels.name'),type: 'text', inputType: 'text',             placeholder: this.$t('auth.placeholders.name'), initialValue: '', autocomplete: 'username', spellcheck: false },
        { name: 'email',      label: this.$t('auth.labels.email'),type: 'text', inputType: 'email',           placeholder: this.$t('auth.placeholders.email'), initialValue: '', autocomplete: 'email', spellcheck: false },
        { name: 'password',   label: this.$t('auth.labels.password'),type: 'password', inputType: 'password', placeholder: this.$t('auth.placeholders.password'), initialValue: '', autocomplete: 'new-password' },
        { name: 'companyId',  label: this.$t('auth.labels.companyId'),type: 'text', inputType: 'text',        placeholder: this.$t('auth.placeholders.companyId'), initialValue: '', autocomplete: 'off', spellcheck: false },
      ],
      loading: false,
      errorKey: 0,
      authService: new AuthService()
    };
  },
  methods: {
    async onFormSubmit({ valid, values }) {
      if (!valid) return;
      this.loading = true;
      try {
        // Everyone who signs up on their own is an employee; the IT head changes roles later
        const user = {
          username: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
          role: 'EMPLOYEE',
          notify_active: true,
          companyCode: values.companyId.trim().toUpperCase(),
          language: this.$i18n.locale.toUpperCase(),
        };
        const formData = new FormData();
        formData.append('user', new Blob([JSON.stringify(user)], { type: 'application/json' }));
        await this.authService.signUp(formData);
        this.$toast.add({ severity: 'success', summary: this.$t('auth.signup.messages.created'),
          detail: this.$t('auth.signup.messages.createdDetail'), life: 5000 });
        this.$router.push('/signIn');
      } catch (error) {
        console.error('Error in sign up', error);
        const status = error?.response?.status;
        // 404 = unknown company code, 409 = email already registered, 400 = invalid data
        const key = { 404: 'companyNotFound', 409: 'emailTaken', 400: 'invalid', 500: 'invalid' }[status] ?? 'server';
        if (key !== 'server') this.errorKey++;
        this.$toast.add({ severity: 'error', summary: this.$t(`auth.signup.messages.${key}`),
          detail: this.$t(`auth.signup.messages.${key}Detail`), life: 5000 });
      } finally {
        this.loading = false;
      }
    },
    handleSlackSignUp() {
      console.log("Usuario quiere signup con Slack");
    }
  }
})
</script>

<template>
  <div class="sign-layout">
    <img src="@/assets/Support_SVG.svg" alt="Illustration of support" width="600" fetchpriority="high"/>
    <div class="form-layout">
      <div class="form-title">
        <div class="text">
          <h1>{{$t('auth.welcome_title')}}<span>TickIT</span></h1>
          <p>{{$t('auth.signup.welcome_message')}}</p>
        </div>
        <img src="@/assets/TickIT_Logo.svg" alt="TickIT Logo">
      </div>
      <div class="form-container">
        <auth-form
            :resolver="resolver"
            :fields="fields"
            :onFormSubmit="onFormSubmit"
            :submitButton = "$t('auth.signup.button')"
            :slack_label="$t('auth.signup.slackButton')"
            :errorKey="errorKey"
            :loading="loading"
            @slack-event="handleSlackSignUp">
        </auth-form>
        <div class="url-links">
          <p>
            {{$t('auth.signup.already_registered')}}
          </p>
          <div></div>
          <router-link to="/signIn" class="inline text-sm text-blue-600 hover:underline">
            {{$t('auth.signup.sign_in')}}
          </router-link>

        </div>
      </div>
    </div>
  </div>
  <parallax-decoration class="decoration"></parallax-decoration>
</template>

<style scoped>
*{
  color: var(--contrast-gray)
}
.sign-layout {
  display: flex;
  height: 100vh;
  align-items: center;
  justify-content: center;
  gap: 4vh;
}
.url-links{
  display: flex;
  align-items: center;
}
.url-links div{
  flex-grow: 1;
}

.form-layout{
  display: flex;
  width: 24%;
  flex-direction: column;
}
.form-title{
  display: flex;
  margin-bottom: 20px;
}
.form-title img{
  width: 20%;
}
.decoration {
  position: absolute;
  z-index: -1;
}
.text h1{
  font-weight: 600;
  margin-bottom: 0;
}
.text h1 span{
  font-weight: 800;
  color: var(--contrast-blue);
}
.text p{
  margin-top: 2px;
  margin-left: 6px;
  font-weight: 350;
  font-size: 15px;
}


</style>