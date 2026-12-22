<script lang="ts">
import {defineComponent} from 'vue'
import { severityConfig, statusConfig } from '../services/severity-configurations';
import {Avatar as PvAvatar, Tag as PvTag} from "primevue";
import StatusBadge from "@/troubleshooting/components/status-badge.component.vue";
import { IssueReportService } from "@/shared/services/report-api.service";
import { UsersService, toPerson } from "@/shared/services/users-api.service";
import { getCurrentRole, Roles } from "@/shared/navigation/role-navigation.js";

export default defineComponent({
  name: "report-issue-card",
  components: {PvTag, PvAvatar, StatusBadge},
  props: {
    border: Boolean,
    issue: Object, //objeto clave - valor
    fullInformation: Boolean
  },
  data() {
    return { severityConfig, statusConfig, taking: false };
  },
  computed: {
    // The editor can save spaces as &nbsp;, which glues a whole paragraph into one "word" and breaks it mid-word
    descriptionHtml() {
      return (this.issue?.description ?? '').replace(/&nbsp;|\u00a0/g, ' ');
    },
    // Only IT can take an issue, and only while it is open and nobody has it
    canTake() {
      return this.fullInformation && !!this.issue?.id && this.issue.status === 'open' && !this.issue.assignee
          && [Roles.IT_MEMBER, Roles.IT_HEAD].includes(getCurrentRole());
    }
  },
  methods:{
    async takeIssue(){
      this.taking = true;
      try {
        await new IssueReportService().takeIssue(this.issue.id);
        const me = await new UsersService().getCurrentUser().then(res => toPerson(res.data)).catch(() => null);
        // The issue object is the one held by the page list, so rows, cards and counters update too
        Object.assign(this.issue, { assignee: me, status: 'in_progress' });
        this.$toast.add({ severity: 'success', summary: this.$t('card.toastIssueTake.takeIssue.issueTaken'),
          detail: this.$t('card.toastIssueTake.takeIssue.issueTakenDesc', { title: this.issue.title }), life: 4000 });
      } catch (e) {
        console.error('Error taking issue', e);
        this.$toast.add({ severity: 'error', summary: this.$t('card.toastIssueTake.error.summary'),
          detail: this.$t('card.toastIssueTake.error.detail'), life: 5000 });
      } finally {
        this.taking = false;
      }
    }}
})
</script>

<template>
  <pv-card class="card"
           :class="{'no-border': border === false}">

    <template #header>
      <div style="display: flex; align-items: center; gap: 10px; margin-top: 20px">
        <h3 style="margin:0; max-width: 700px">{{ issue.title }}</h3>
        <pv-tag :severity="severityConfig[issue.severity]" :value="$t(`status.${issue.severity}`)" />
        <div style="display: flex; flex: 1"></div>
        <p v-if="issue.submittedAt">{{issue.submittedAt.toLocaleDateString($i18n.locale)}}</p>
      </div>
    </template>
    <template #content>
      <div class="contentWithImage" :class="{ 'no-image': !issue.imgUrl }">
        <div class="content-text">
          <div class="htmlDesc" v-html="descriptionHtml"></div>
          <div class="extraInfoContainer">
            <div class="iconTextContainer" v-if="issue.screen" v-tooltip.top="$t('common.locationHint')">
              <i class="pi pi-map-marker" aria-hidden="true"></i>
              <p>{{ issue.screen }}</p>
            </div>
            <div class="iconTextContainer" v-if="issue.companyRole">
              <i class="pi pi-user"></i>
              <p>{{ issue.companyRole }}</p>
            </div>
          </div>
        </div>
        <img v-if="issue.imgUrl" class="issue-image" :src="issue.imgUrl" width="300" alt="" loading="lazy">
      </div>
    </template>
    <template #footer >
      <div style="display: flex; justify-content: space-evenly;">
        <div class="footerContainer" v-if="issue.assignee" >
          <h4>{{$t("card.assignedMember")}}</h4>
          <div style="display: flex; gap: 5px; align-items: center">
          <pv-avatar :image="issue.assignee.img_url" shape="circle"></pv-avatar>
          <p>{{issue.assignee.name}}</p>
          </div>
        </div>
        <div class="footerContainer" v-if="issue.status">
          <h4>{{$t("card.status")}}</h4>
          <!-- Same badge (colour and icon) as the issue lists -->
          <status-badge :status="issue.status" />
        </div>
        <div class="footerContainer" v-if="issue.resolvedAt">
          <h4>{{$t("card.solvedAt")}}</h4>
          <p>{{issue.resolvedAt.toLocaleDateString($i18n.locale)}}</p>
        </div>
        <div class="footerContainer" v-if="canTake" style="margin-top: 40px">
          <pv-button icon="pi pi-check" :label="$t('card.takeIssue')" :loading="taking" @click="takeIssue()"></pv-button>
        </div>
      </div>
    </template>
  </pv-card>
</template>

<style scoped>
.htmlDesc{
  overflow-wrap: break-word;
  /* Long descriptions (up to 3000 characters) scroll inside their own box */
  max-height: 18rem;
  overflow-y: auto;
  padding-right: 0.5rem;
  scrollbar-width: thin;
  scrollbar-color: #9DB8D3 transparent;
}
.no-border {
  border: none !important;
  box-shadow: none !important;
}
.card{
  width: 100%;
  box-sizing: border-box;
}
.contentWithImage {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}
/* The text takes all the room the image leaves; without an image it fills the card */
.content-text {
  flex: 1 1 auto;
  min-width: 0;
}
.issue-image {
  flex: none;
  max-width: 300px;
  height: auto;
  border-radius: 12px;
  border: 1px solid var(--line);
  object-fit: cover;
}
@media (max-width: 640px) {
  .contentWithImage {
    flex-direction: column;
  }
  .issue-image {
    max-width: 100%;
  }
}
.extraInfoContainer{
  margin-top: 2rem;
}
.iconTextContainer p{
  margin: 0;
}
.iconTextContainer{
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 1rem;
}
.card{
  padding-left: 3vh;
}
</style>