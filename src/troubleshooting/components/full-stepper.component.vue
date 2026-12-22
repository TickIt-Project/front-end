<script>
import { IssueReportService } from '@/shared/services/report-api.service.js'
import {FileUpload as PvFileUpload, Select as PvSelect, Tag as PvTag} from "primevue";
import {FormField as PvFormField} from "@primevue/forms";
import {severityConfig} from "@/shared/services/severity-configurations.js";
import ReportIssueCard from "@/shared/components/report-issue-card.component.vue";
import {IssueReportAssembler} from "@/shared/services/report-assembler.js";
import supportIllustration from "@/assets/Support_SVG.svg";

// The backend rejects shorter descriptions (400)
const MIN_DESCRIPTION_CHARS = 30;


export default {
  name: "full-stepper",
  components: {ReportIssueCard, PvTag, PvFormField, PvFileUpload, PvSelect},
  data() {
    return {
      formValues: {
        title: '',
        description: '',
        url: '',
        severity: null,
        screenResolved: null,
      },
      supportIllustration,
      image: null,
      imagePreview: null,
      value: '',
      maxCharsDesc: 3000,
      minCharsDesc: MIN_DESCRIPTION_CHARS,
      maxCharsTitle: 100,
      screenResolved: null,
      submitting: false,
      submitError: '',
      reportService: new IssueReportService(),
      reportAssembler: new IssueReportAssembler(),
      /**
       * @property {Array<Object>} fields
       * @description Defines the structure of form fields to be rendered dynamically
       */
      fields: [
        { name: 'title',       label: this.$t('report.steps.1.fields.title'),          type: 'text', inputType: 'text',  placeholder: this.$t('report.steps.1.fields.title'), initialValue: '' },
        { name: 'description',label: this.$t('report.steps.1.fields.description'),    type: 'editor', inputType: 'text',  placeholder: this.$t('report.steps.1.fields.description'), initialValue: '' },
        { name: 'url',        label: this.$t('report.steps.1.fields.url'),            type: 'text', inputType: 'text',  placeholder: this.$t('report.steps.1.fields.url'), initialValue: '' },
        { name: 'severity',        label: this.$t('report.steps.1.fields.severity'),   type: 'select', inputType: 'select',  placeholder: this.$t('report.steps.1.fields.severity'), initialValue: '', editable: false, options:[] },
      ]
    }
  },
  mounted(){
    Promise.all([
      this.reportService.getSeverityOptions(),
    ])
        .then(([severityRes]) => {
          // severity
          const severityField = this.fields.find(f => f.name === 'severity');
          if (severityField && Array.isArray(severityRes.data)) {
            severityField.options = severityRes.data.map(sev => ({
              label: this.$t(`status.${sev}`),
              value: sev
            }));
          }
        });
  },
  methods: {
    formValuesToEntity(formValues) {
      let report = this.reportAssembler.EntityFromResponse({
        id : null,
        companyId : null,
        title : formValues.title,
        description : formValues.description,
        screen : this.screenResolved?.name ?? '',
        url: formValues.url,
        companyRole : '',
        severity : formValues.severity?.value,
        img_url : this.imagePreview,
        status : null,
        reporter : null,
        assignee : null,
        resolvedAt : null,
        submittedAt : null,
        ticketOption : false}
    );
      return report;
  },
  async convertScreen(url){
    const parts = url.replace(/^https?:\/\//, '').split('/');
    const screenPartUrl = parts[1]?.toLowerCase() ?? ''
    // { id, name } of a known screen of the company; otherwise just the url segment as name
    const location = await this.reportService.getScreenLocationByName(screenPartUrl).catch(() => null)
    return location ?? { id: null, name: screenPartUrl }
  },
  async submitReport(){
    if (!this.formIsValid || this.submitting) return;
    this.submitting = true;
    this.submitError = '';
    try {
      await this.reportService.createIssueReport({
        title: this.formValues.title.trim(),
        description: this.formValues.description,
        severity: this.formValues.severity?.value,
        issueScreenUrl: this.formValues.url,
        screenLocationId: this.screenResolved?.id ?? null,
      }, this.image);
      this.$toast.add({ severity: 'success', summary: this.$t('report.steps.3.success'),
        detail: this.$t('report.steps.3.successDetail'), life: 4000 });
      this.$router.push('/issues/reported');
    } catch (e) {
      console.error('Error creating issue report', e);
      this.submitError = this.$t('report.steps.3.error');
      this.$toast.add({ severity: 'error', summary: this.$t('report.steps.3.error'),
        detail: this.$t(e.response?.status === 400 ? 'report.steps.3.errorInvalid' : e.response?.status === 503 ? 'report.steps.3.errorNoImages' : 'report.steps.3.errorRetry'), life: 6000 });
    } finally {
      this.submitting = false;
    }
  },
  // The image is sent together with the report, not uploaded on its own
  onSelectImage(event) {
    this.clearImage();
    const file = event.files?.[0];
    if (!file) return;
    this.image = file;
    this.imagePreview = URL.createObjectURL(file);
  },
  clearImage() {
    if (this.imagePreview) URL.revokeObjectURL(this.imagePreview);
    this.image = null;
    this.imagePreview = null;
  }
  },
  beforeUnmount() {
    this.clearImage();
  },
  computed: {
    titleLength() {
      return (this.formValues.title || '').trim().length;
    },

    descPlainLength() {
      // Visible text only: no tags, and entities like &nbsp; count as one character
      const html = this.formValues.description || '';
      return (new DOMParser().parseFromString(html, 'text/html').body.textContent || '').trim().length;
    },

    isOverLimit() {
      return this.titleLength > this.maxCharsTitle || this.descPlainLength > this.maxCharsDesc;
    },

    requiredFieldsFilled() {
      return (
          this.titleLength >= 3 &&
          this.descPlainLength >= this.minCharsDesc &&
          !!this.formValues.url &&
          !!this.formValues.severity &&
          !!this.formValues.url
      );
    },

    formIsValid() {
      return this.requiredFieldsFilled && !this.isOverLimit;
    },

  },
  watch: {
    'formValues.url': {
      async handler(newUrl) {
        if (!newUrl) {
          this.screenResolved = null;
          return;
        }
        this.screenResolved = await this.convertScreen(newUrl);
      }
    }
  }
}
</script>

<template>
  <pv-stepper value="1">
    <pv-step-item value="1">
      <pv-step>{{$t('report.steps.1.header')}}</pv-step>
      <pv-step-panel v-slot="{ activateCallback }">
        <div class="content report-form-step">
          <div class="formContainer">
            <div class="formContainer" v-for="field in fields" :key="field.name">
              <div v-if="field.type === 'text'" class="field">
                <label :for="field.name">{{ field.label }}</label>
                <pv-input-text
                    :id="field.name"
                    v-model="formValues[field.name]"
                    :type="field.name === 'url' ? 'url' : 'text'"
                    :placeholder="field.name === 'url' ? 'https://' : undefined"
                    fluid
                    :maxlength="field.name === 'title' ? maxCharsTitle : undefined"
                />
              </div>

              <div v-if="field.type === 'editor'" class="field">
                <label class="editorLabel" :for="field.name">{{ field.label }}</label>
                <pv-editor
                    v-model="formValues[field.name]"
                    editorStyle="height: 14rem; overflow-y: auto;">
                    <template v-slot:toolbar>
                      <span class="ql-formats">
                          <button v-pv-tooltip.bottom="'Bold'" class="ql-bold"></button>
                          <button v-pv-tooltip.bottom="'Italic'" class="ql-italic"></button>
                          <button v-pv-tooltip.bottom="'Underline'" class="ql-underline"></button>
                      </span>
                      <span class="ql-formats">
                        <button v-pv-tooltip.bottom="'Ordered List'" class="ql-list" value="ordered"></button>
                      </span>

                    </template>
                </pv-editor>

                <p class="counter tabular" :style="{ color: descPlainLength > maxCharsDesc ? 'var(--alert)' : undefined }">
                  {{ descPlainLength }} / {{ maxCharsDesc }} {{ $t('report.steps.1.characters') }}
                  <span v-if="descPlainLength < minCharsDesc"> · {{ $t('report.steps.1.descMin', { n: minCharsDesc }) }}</span>
                </p>
              </div>

              <div v-if="field.type === 'select'" class="field">
                <label :for="field.name">
                  {{ field.label }}
                  <i
                      v-if="field.name === 'severity'"
                      class="pi pi-info-circle severity-info"
                      v-tooltip="{ value: $t('severity.tooltip.all'), escape: false }"
                  />
                </label>
                <pv-select
                    v-model="formValues[field.name]"
                    :editable="field.editable"
                    class="select"
                    :options="field.options"
                    optionLabel="label"
                    :inputId="field.name"
                />
              </div>

            </div>
          </div>
          <!-- Brand illustration in the free space next to the form (hidden on small screens) -->
          <img class="report-illustration" :src="supportIllustration" alt="" width="460" height="301" aria-hidden="true">
          </div>
        <div class="buttons">
          <pv-button :disabled="!formIsValid" :label="$t('report.steps.buttons.next')" @click="activateCallback('2')" />
        </div>
      </pv-step-panel>
    </pv-step-item>
    <pv-step-item value="2">
      <pv-step>{{$t('report.steps.2.header')}}</pv-step>
      <pv-step-panel v-slot="{ activateCallback }">
        <div class="content">
          <pv-file-upload
              name="file"
              mode="advanced"
              customUpload
              :auto="false"
              :multiple="false"
              accept="image/png, image/jpeg"
              :maxFileSize="5 * 1024 * 1024"
              dragDrop
              :chooseLabel="$t('report.steps.2.select_img')"
              :uploadLabel="$t('report.steps.2.upload')"
              :cancelLabel="$t('report.steps.2.cancel')"
              :showUploadButton="false"
              @select="onSelectImage"
              @remove="clearImage"
              @clear="clearImage"
          >
            <template #empty>
              <div class="fileUpload">
                <i class="pi pi-cloud-upload" />
                <p>{{$t('report.steps.2.img_text')}}</p>
              </div>
            </template>
          </pv-file-upload>

        </div>
        <div class="buttons">
          <pv-button :label="$t('report.steps.buttons.back')" severity="secondary" @click="activateCallback('1')" />
          <pv-button :label="$t('report.steps.buttons.next')" @click="activateCallback('3')" />
        </div>
      </pv-step-panel>
    </pv-step-item>
      <pv-step-item value="3">
        <pv-step>{{$t('report.steps.3.header')}}</pv-step>
        <pv-step-panel v-slot="{ activateCallback }">
          <div class="content">
            <report-issue-card :border="true" :issue="formValuesToEntity(formValues)"></report-issue-card>
          </div>
          <div class="buttons">
            <pv-button :label="$t('report.steps.buttons.back')" severity="secondary" @click="activateCallback('2')" />
            <pv-button :label="$t('report.steps.buttons.submit')" :loading="submitting" @click="submitReport"/>
          </div>
          <p v-if="submitError" class="submit-error" role="alert">{{ submitError }}</p>
        </pv-step-panel>
    </pv-step-item>
  </pv-stepper>
</template>

<style scoped>

.fileUpload i{
  border-radius: 50%;
  border: 2px solid var(--line);
  padding: 1.5rem;
  font-size: 2rem;
  color: var(--muted);
}
.fileUpload{
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  color: var(--muted);
}
.buttons{
  margin-top: 1.5rem;
  display: flex;
  gap: 0.75rem;
}
/* Step 1: form on the left, illustration on the right */
.report-form-step{
  display: flex;
  align-items: center;
  gap: 3rem;
}
.report-form-step > .formContainer{
  flex: 1 1 640px;
}
.report-illustration{
  flex: 0 1 420px;
  min-width: 0;
  width: 100%;
  height: auto;
}
@media (max-width: 960px){
  .report-illustration{ display: none; }
}
.formContainer{
  max-width: 640px;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}
.field{
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.field label, .editorLabel{
  font-weight: 500;
  font-size: 0.9rem;
  color: var(--ink);
}
.select{
  width: 100%;
}
.submit-error{
  margin: 0.75rem 0 0;
  color: #b91c1c;
  font-weight: 600;
}
.counter{
  margin: 0.35rem 0 0;
  font-size: 0.8rem;
  color: var(--muted);
}
.severity-info {
  margin-left: 0.35rem;
  color: var(--muted);
  cursor: help;
  font-size: 0.85rem;
}
</style>
