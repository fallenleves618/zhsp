<template>
  <v-col>
    <span class="item-subtitle">{{ props.item.subtitle }}</span>
    <v-textarea
      :loading="props.item.isLoading"
      :disabled="props.item.isLoading"
      hide-details
      class="input-style"
      bg-color="rgb(242, 245, 253)"
      auto-grow
      :readonly="!props.isChanging"
      variant="outlined"
      density="compact"
      v-model="props.item.newContent"
    />
    <v-row dense justify="end" style="height: 32px">
      <v-col cols="1">
        <v-img
          @click="handleShowChange(props.item)"
          class="btn-icon"
          src="assets/images/icons/edit.svg"
          alt="edit-icon"
        />
      </v-col>
    </v-row>
    <div v-show="props.item.showInput" style="margin-top: 16px">
      <v-row align="end">
        <v-col cols="11">
          <v-textarea
            :disabled="props.item.isLoading"
            label="修改意见"
            placeholder="输入修改意见后，可以重新生成证据"
            v-model="props.item.edit_opinion"
            rows="4"
            :loading="props.item.isLoading"
            :hide-details="true"
            class="input-style"
            bg-color="rgb(243, 285, 255)"
            auto-grow
            variant="outlined"
            density="compact"
          ></v-textarea>
        </v-col>
        <v-col cols="3">
          <v-row>
            <v-col>
              <v-btn @click="handleCancelRewrite(props.item)" color="secondary">
                还原
              </v-btn>
            </v-col>
            <v-col>
              <v-btn @click="handleRewrite(props.item)"> 重写 </v-btn>
            </v-col>
          </v-row>
        </v-col>
      </v-row>
    </div>
  </v-col>
</template>

<script setup lang="ts">
import type { FormatedFileBody } from "./instrumentModuleInterface";
const props = defineProps<{
  item: FormatedFileBody;
  isChanging: Boolean;
}>();
const computedItem = computed({
  get: () => {
    props.item;
  },
  set: () => {},
});
const handleShowChange = (item: FormatedFileBody) => {};
const handleCancelRewrite = (item: FormatedFileBody) => {};
const handleRewrite = (item: FormatedFileBody) => {};
</script>
<style lang="scss">
.item-subtitle {
  font-weight: bold;
  font-size: 1.1rem;
  margin: 32px 4px;
}
.input-style {
  white-space: pre-line; /* 处理 \n 为换行 */
  font-size: 1rem;
}
.btn-icon {
  width: 48px;
}
</style>
