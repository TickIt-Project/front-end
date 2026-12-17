<script lang="ts">
import {defineComponent} from 'vue'
import NavHeader from "@/public/components/nav-header.component.vue";
import UserCard from "@/users/components/user-card.component.vue";
import { UsersService } from '@/shared/services/users-api.service';

export default defineComponent({
  name: "profle",
  components: {UserCard, NavHeader},
  data() {
    return {
      user: null as any,
      jobTitle: '',
      saving: false,
      usersService: new UsersService()
    };
  },
  async mounted() {
    const { data } = await this.usersService.getCurrentUser();
    this.user = data;
    if (data.companyRoleId) {
      this.usersService.getCompanyRole(data.companyRoleId)
          .then(res => { this.jobTitle = res.data?.name ?? ''; })
          .catch(() => {});
    }
  },
  methods: {
    async saveProfile(changes: { name: string, email: string }, done: (ok: boolean, message?: string) => void) {
      this.saving = true;
      try {
        await this.usersService.updateUser(this.user.id, changes);
        Object.assign(this.user, changes);
        done(true);
      } catch (e: any) {
        done(false, e?.notSupported ? this.$t('user.badge.errors.notSupported') : undefined);
      } finally {
        this.saving = false;
      }
    },
    async changePassword({ oldPassword, newPassword }, done: (error?: string) => void) {
      this.saving = true;
      try {
        await this.usersService.updatePassword({ userId: this.user.id, oldPassword, newPassword });
        done();
      } catch (e: any) {
        console.error('Error updating password', e);
        const status = e?.response?.status;
        done(status === 400 || status === 403 || status === 409
            ? this.$t('user.badge.errors.wrongPassword')
            : this.$t('user.badge.errors.save'));
      } finally {
        this.saving = false;
      }
    },
    async changePhoto(file: File, done: (ok: boolean) => void) {
      try {
        const res = await this.usersService.updateProfileImage(this.user.id, file);
        if (res.data?.profileImageUrl) this.user.profileImageUrl = res.data.profileImageUrl;
        done(true);
      } catch (e) {
        console.error('Error uploading profile image', e);
        done(false);
      }
    }
  }
})
</script>

<template>
  <nav-header></nav-header>
  <user-card
      v-if="user"
      :name="user.name"
      :email="user.email"
      v-model:profileImage="user.profileImageUrl"
      :role="user.role"
      :job-title="jobTitle"
      :company="user.companyName"
      :saving="saving"
      @save-profile="saveProfile"
      @change-password="changePassword"
      @change-photo="changePhoto"
  />
</template>
