<script lang="ts">
import {defineComponent} from 'vue'
import { severityConfig, statusConfig } from '../services/severity-configurations';
import {Avatar as PvAvatar, Tag as PvTag} from "primevue";
import { IssueReportService } from "@/shared/services/report-api.service";
import { UsersService, toPerson } from "@/shared/services/users-api.service";
import { getCurrentRole, Roles } from "@/shared/navigation/role-navigation.js";

export default defineComponent({
  name: "report-issue-card",
  components: {PvTag, PvAvatar},
  props: {
    border: Boolean,
    issue: Object, //objeto clave - valor
    fullInformation: Boolean
  },
  data() {
    return { severityConfig, statusConfig, taking: false };
  },
  computed: {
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
      <div class="contentWithImage">
        <div>
          <div class="htmlDesc" v-html="issue.description"></div>
          <div class="extraInfoContainer">
            <div class="iconTextContainer">
              <i class="pi pi-map-marker"></i>
              <p>{{ issue.screen }}</p>
            </div>
            <div class="iconTextContainer" v-if="issue.companyRole">
              <i class="pi pi-user"></i>
              <p>{{ issue.companyRole }}</p>
            </div>
          </div>
        </div>
        <img v-if="issue.imgUrl" :src="issue.imgUrl" width="300" alt="" loading="lazy">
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
          <pv-tag :value="$t(`status.${issue.status}`)" :severity="statusConfig[issue.status]"></pv-tag>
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
  max-width: 500px;
  overflow-wrap: break-word;
}
.no-border {
  border: none !important;
  box-shadow: none !important;
}
.card{
  width: fit-content;
}
.contentWithImage {
  display: flex;
  align-items: flex-start;
  gap: 20px;
}

.contentWithImage img {
  max-width: 300px;
  height: auto;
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