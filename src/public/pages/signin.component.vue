<script lang="ts">
import {defineComponent} from 'vue'
import ParallaxDecoration from "@/public/components/parallax-decoration.component.vue";
import NavHeader from "@/public/components/nav-header.component.vue";
import AuthForm from "@/shared/components/auth-form.component.vue";
import { AuthService } from "@/public/services/auth-api.service.js";
import { UsersService } from "@/shared/services/users-api.service.js";
import { clearSession } from "@/shared/services/http-common.js";

import { getHomeRoute } from "@/shared/navigation/role-navigation.js";
import i18n from "@/i18n.js";
import { applyLocale, hasStoredLocale } from "@/shared/services/locale.js";

//resolver
import {zodResolver} from "@primevue/forms/resolvers/zod";
import {z} from "zod";

export default defineComponent({
  name: "signin",
  components: {AuthForm, NavHeader, ParallaxDecoration},
  data() {
    return {
      resolver: zodResolver(
          z.object({
            email: z
                .email({ message: this.$t('auth.signIn.messages.email') }),
            password: z.string().min(8, { message: this.$t('auth.signIn.messages.password') }),
          })
      ),
      /**
       * @property {Array<Object>} fields
       * @description Defines the structure of form fields to be rendered dynamically
       */
      authService: new AuthService(),
      usersService: new UsersService(),
      loading: false,
      errorKey: 0,
      fields: [
        { name: 'email',      label: this.$t('auth.labels.email'),type: 'text', inputType: 'email',           placeholder: this.$t('auth.placeholders.email'), initialValue: '', autocomplete: 'username', spellcheck: false },
        { name: 'password',   label: this.$t('auth.labels.password'),type: 'password', inputType: 'password', placeholder: this.$t('auth.placeholders.password'), initialValue: '', autocomplete: 'current-password' },
      ]
    };
  },
  methods: {
    async onFormSubmit({ valid, values }) {
      if (!valid) return;
      this.loading = true;
      try {
        const { data } = await this.authService.signIn(values);
        localStorage.setItem('auth_token', data.token);
        localStorage.setItem('user_id', data.userId);
        localStorage.setItem('company_id', data.companyId);

        const { data: user } = await this.usersService.getUserById(data.userId);
        localStorage.setItem('user_role', user.role);
        if (user.companyRoleId) localStorage.setItem('company_role_id', user.companyRoleId);
        // First visit on this browser: use the language saved on the account
        if (!hasStoredLocale()) applyLocale(i18n, user.language);

        this.$router.push(this.$route.query.redirect || getHomeRoute(user.role));
      } catch (error) {
        console.error('Error in sign in', error);
        clearSession();
        // 400 = wrong password, 404 = unknown email: say so and shake the fields.
        // Anything else is a server or network problem, not the user's data.
        const status = error?.response?.status;
        const badCredentials = status === 400 || status === 401 || status === 404;
        if (badCredentials) this.errorKey++;
        this.$toast.add({
          severity: 'error',
          summary: this.$t(badCredentials ? 'auth.signIn.messages.badCredentials' : 'auth.signIn.messages.server'),
          detail: this.$t(badCredentials ? 'auth.signIn.messages.badCredentialsDetail' : 'auth.signIn.messages.serverDetail'),
          life: 4000
        });
      } finally {
        this.loading = false;
      }
    },
    handleSlackSignIn() {
      console.log("Usuario quiere signin con Slack");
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
          <p>{{$t('auth.signIn.welcome_message')}}</p>
        </div>
        <img src="@/assets/TickIT_Logo.svg" alt="TickIT Logo">
      </div>
      <div class="form-container">
        <auth-form
            :resolver="resolver"
            :fields="fields"
            :onFormSubmit="onFormSubmit"
            :submitButton = "$t('auth.signIn.button')"
            :slack_label="$t('auth.signIn.slackButton')"
            :errorKey="errorKey"
            :loading="loading"
            @slack-event="handleSlackSignIn">
        </auth-form>
        <div class="url-links">
          <p>
            {{$t('auth.signIn.notRegistered')}}
          </p>
          <div></div>
          <router-link to="/signUp" class="inline text-sm text-blue-600 hover:underline">
            {{$t('auth.signIn.signUp')}}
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