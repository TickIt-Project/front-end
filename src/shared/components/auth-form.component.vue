<script>


export default{
  name: "auth-form",
  props: {
    resolver: Function,
    fields: Array,
    onFormSubmit: Function,
    submitButton: String,
    slack_label: String
  }
}
</script>


<template>
    <div class="form" >
      <pv-form :resolver="resolver" @submit="onFormSubmit" class="formFields" method="post">
        <pv-form-field v-for="field in fields" :key="field.name" v-slot="$field" as="section" :name="field.name" :initialValue="field.initialValue" >
          <label :for="field.name">{{ field.label }}</label>
          <pv-input-text
            v-if="field.type === 'text' || field.type === 'number'"
            :id="field.name"
            :type="field.inputType"
            :placeholder="field.placeholder"
            :autocomplete="field.autocomplete"
            :spellcheck="field.inputType === 'email' ? false : undefined"
            :aria-invalid="$field?.invalid || undefined"
            :aria-describedby="$field?.invalid ? `${field.name}-error` : undefined"
            required
            fluid
          />
          <pv-password
            v-if="field.type === 'password'"
            :inputId="field.name"
            :placeholder="field.placeholder"
            :inputProps="{
              autocomplete: field.autocomplete,
              required: true,
              'aria-invalid': $field?.invalid || undefined,
              'aria-describedby': $field?.invalid ? `${field.name}-error` : undefined
            }"
            :feedback="false"
            toggleMask
            fluid
          />
          <pv-message
            v-if="$field?.invalid"
            :id="`${field.name}-error`"
            severity="error"
            size="small"
            variant="simple"
          >{{ $field.error?.message }}</pv-message>
        </pv-form-field>
        <div class="buttons">
        <pv-button class="button" type="submit" :label="submitButton" />
        <pv-button
            type="button"
            @click="$emit('slack-event')"
            severity="secondary">
          <img src="../../assets/slack.svg" alt="" style="width: 17px">
          <span>{{slack_label}}</span>
        </pv-button>
        </div>
      </pv-form>
    </div>
</template>

<style scoped>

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
