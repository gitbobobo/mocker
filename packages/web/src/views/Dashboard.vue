<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  NCard,
  NGrid,
  NGi,
  NStatistic,
  NSpin,
  NAlert,
  NTag,
  NButton,
  NSpace,
} from "naive-ui";
import { api, type ContainerInfo } from "../api";
import { RefreshOutlined } from "../components/icons";

const loading = ref(true);
const dockerAvailable = ref(false);
const containers = ref<ContainerInfo[]>([]);
const stats = ref({ artists: 0, albums: 0, tracks: 0, totalSize: 0 });

async function refresh() {
  loading.value = true;
  try {
    const [dockerRes, containerRes, statsRes] = await Promise.allSettled([
      api.getDockerStatus(),
      api.getContainers(),
      api.getLibraryStats(),
    ]);
    if (dockerRes.status === "fulfilled") dockerAvailable.value = dockerRes.value.available;
    if (containerRes.status === "fulfilled") containers.value = containerRes.value;
    if (statsRes.status === "fulfilled") stats.value = statsRes.value;
  } finally {
    loading.value = false;
  }
}

function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

onMounted(refresh);
</script>

<template>
  <div>
    <NSpace justify="space-between" align="center" style="margin-bottom: 16px">
      <h2 style="margin: 0">仪表盘</h2>
      <NButton @click="refresh" :loading="loading">
        <template #icon><RefreshOutlined /></template>
        刷新
      </NButton>
    </NSpace>

    <NSpin :show="loading">
      <NAlert v-if="!dockerAvailable && !loading" type="warning" style="margin-bottom: 16px">
        Docker 未连接，请确认 Docker 已启动。
      </NAlert>

      <!-- 概览统计 -->
      <NGrid :cols="4" :x-gap="12" :y-gap="12" style="margin-bottom: 24px">
        <NGi>
          <NCard>
            <NStatistic label="运行中容器">
              <template #prefix>🟢</template>
              {{ containers.filter((c) => c.status === "running").length }}
            </NStatistic>
          </NCard>
        </NGi>
        <NGi>
          <NCard>
            <NStatistic label="已停止容器">
              <template #prefix>🔴</template>
              {{ containers.filter((c) => c.status !== "running").length }}
            </NStatistic>
          </NCard>
        </NGi>
        <NGi>
          <NCard>
            <NStatistic label="音乐曲目">
              <template #prefix>🎵</template>
              {{ stats.tracks }}
            </NStatistic>
          </NCard>
        </NGi>
        <NGi>
          <NCard>
            <NStatistic label="数据大小" :value="formatSize(stats.totalSize)">
              <template #prefix>💾</template>
            </NStatistic>
          </NCard>
        </NGi>
      </NGrid>

      <!-- 容器列表 -->
      <NCard title="容器状态">
        <div v-if="containers.length === 0" style="text-align: center; padding: 32px; opacity: 0.5">
          暂无容器，前往「服务器管理」创建
        </div>
        <NGrid v-else :cols="1" :y-gap="8">
          <NGi v-for="c in containers" :key="c.id">
            <NCard size="small" embedded>
              <NSpace justify="space-between" align="center">
                <NSpace align="center">
                  <NTag :type="c.status === 'running' ? 'success' : 'error'" size="small">
                    {{ c.status }}
                  </NTag>
                  <strong>{{ c.name }}</strong>
                  <span style="opacity: 0.6">{{ c.serverType }}</span>
                </NSpace>
                <span style="opacity: 0.5; font-size: 12px">
                  {{ c.id.substring(0, 12) }}
                </span>
              </NSpace>
            </NCard>
          </NGi>
        </NGrid>
      </NCard>

      <!-- 音乐库概览 -->
      <NGrid :cols="2" :x-gap="12" :y-gap="12" style="margin-top: 24px">
        <NGi>
          <NCard>
            <NStatistic label="艺术家" :value="stats.artists">
              <template #prefix>🎤</template>
            </NStatistic>
          </NCard>
        </NGi>
        <NGi>
          <NCard>
            <NStatistic label="专辑" :value="stats.albums">
              <template #prefix>💿</template>
            </NStatistic>
          </NCard>
        </NGi>
      </NGrid>
    </NSpin>
  </div>
</template>
