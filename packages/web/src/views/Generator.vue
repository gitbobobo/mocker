<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  NCard,
  NForm,
  NFormItem,
  NInputNumber,
  NSelect,
  NButton,
  NSpace,
  NAlert,
  NGrid,
  NGi,
  NRadioGroup,
  NRadio,
  NDivider,
  NTag,
  useMessage,
} from "naive-ui";
import { api, type Preset, type GeneratorConfig, type GenerationResult } from "../api";

const message = useMessage();

const presets = ref<Preset[]>([]);
const loading = ref(false);
const generating = ref(false);
const result = ref<GenerationResult | null>(null);

const config = ref<GeneratorConfig>({
  artistCount: 2,
  albumsPerArtist: 2,
  tracksPerAlbum: 5,
  durationSeconds: 10,
  genre: "Pop",
  year: new Date().getFullYear().toString(),
  coverArtStyle: "gradient",
});

const genreOptions = [
  { label: "Pop", value: "Pop" },
  { label: "Rock", value: "Rock" },
  { label: "Jazz", value: "Jazz" },
  { label: "Electronic", value: "Electronic" },
  { label: "Classical", value: "Classical" },
  { label: "R&B", value: "R&B" },
  { label: "Hip-Hop", value: "Hip-Hop" },
  { label: "Folk", value: "Folk" },
];

async function loadPresets() {
  loading.value = true;
  try {
    presets.value = await api.getPresets();
  } catch (e) {
    message.error("加载预设失败");
  } finally {
    loading.value = false;
  }
}

function applyPreset(preset: Preset) {
  config.value = { ...preset.config };
  message.success(`已应用预设: ${preset.name}`);
}

async function generate() {
  generating.value = true;
  result.value = null;
  try {
    result.value = await api.generateLibrary(config.value);
    message.success(
      `生成完成！${result.value.artists} 艺术家, ${result.value.albums} 专辑, ${result.value.tracks} 曲目`,
    );
  } catch (e: any) {
    message.error(e.message || "生成失败");
  } finally {
    generating.value = false;
  }
}

async function clearData() {
  try {
    await api.clearLibrary();
    result.value = null;
    message.success("数据已清除");
  } catch (e: any) {
    message.error(e.message || "清除失败");
  }
}

onMounted(loadPresets);
</script>

<template>
  <div>
    <h2 style="margin: 0 0 16px">数据生成</h2>

    <!-- 预设快捷选择 -->
    <NCard title="快速预设" size="small" style="margin-bottom: 16px">
      <NSpace>
        <NButton
          v-for="preset in presets"
          :key="preset.id"
          @click="applyPreset(preset)"
          secondary
        >
          {{ preset.name }}
          <NTag size="tiny" style="margin-left: 4px">{{ preset.id }}</NTag>
        </NButton>
      </NSpace>
    </NCard>

    <!-- 生成配置 -->
    <NGrid :cols="2" :x-gap="16">
      <NGi>
        <NCard title="生成配置">
          <NForm label-placement="left" label-width="100">
            <NFormItem label="艺术家数">
              <NInputNumber v-model:value="config.artistCount" :min="1" :max="50" style="width: 100%" />
            </NFormItem>
            <NFormItem label="专辑/艺术家">
              <NInputNumber v-model:value="config.albumsPerArtist" :min="1" :max="20" style="width: 100%" />
            </NFormItem>
            <NFormItem label="曲目/专辑">
              <NInputNumber v-model:value="config.tracksPerAlbum" :min="1" :max="30" style="width: 100%" />
            </NFormItem>
            <NFormItem label="时长(秒)">
              <NInputNumber v-model:value="config.durationSeconds" :min="1" :max="300" style="width: 100%" />
            </NFormItem>
          </NForm>
        </NCard>
      </NGi>

      <NGi>
        <NCard title="元数据配置">
          <NForm label-placement="left" label-width="100">
            <NFormItem label="风格">
              <NSelect v-model:value="config.genre" :options="genreOptions" />
            </NFormItem>
            <NFormItem label="年份">
              <NInputNumber :value="Number(config.year)" :min="1950" :max="2030" style="width: 100%"
                @update:value="(v: number) => (config.year = String(v))" />
            </NFormItem>
            <NFormItem label="封面风格">
              <NRadioGroup v-model:value="config.coverArtStyle">
                <NRadio value="gradient">渐变</NRadio>
                <NRadio value="solid">纯色</NRadio>
                <NRadio value="noise">噪点</NRadio>
              </NRadioGroup>
            </NFormItem>
          </NForm>

          <NDivider />

          <NSpace vertical>
            <NButton type="primary" block @click="generate" :loading="generating">
              🎵 生成测试数据
            </NButton>
            <NButton block @click="clearData" :disabled="generating">
              🗑️ 清除所有数据
            </NButton>
          </NSpace>
        </NCard>
      </NGi>
    </NGrid>

    <!-- 生成结果 -->
    <NAlert v-if="result" type="success" style="margin-top: 16px" title="生成完成">
      艺术家: {{ result.artists }} | 专辑: {{ result.albums }} | 曲目: {{ result.tracks }}
    </NAlert>
  </div>
</template>
