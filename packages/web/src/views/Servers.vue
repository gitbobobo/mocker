<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  NCard,
  NButton,
  NSpace,
  NTag,
  NModal,
  NSelect,
  NInput,
  NForm,
  NFormItem,
  NPopconfirm,
  NEmpty,
  useMessage,
} from "naive-ui";
import {
  api,
  type ContainerInfo,
  type ServerTemplate,
} from "../api";
import {
  StopOutlined,
  DeleteOutlined,
  RefreshOutlined,
  PlusOutlined,
} from "../components/icons";

const message = useMessage();

const containers = ref<ContainerInfo[]>([]);
const templates = ref<ServerTemplate[]>([]);
const loading = ref(false);
const showModal = ref(false);

// 新建表单
const newServer = ref({
  templateType: "",
  name: "",
});

const templateOptions = ref<{ label: string; value: string }[]>([]);

async function refresh() {
  loading.value = true;
  try {
    const [c, t] = await Promise.all([api.getContainers(), api.getTemplates()]);
    containers.value = c;
    templates.value = t;
    templateOptions.value = t.map((t) => ({ label: t.label, value: t.type }));
  } catch (e: any) {
    message.error(e.message || "加载失败");
  } finally {
    loading.value = false;
  }
}

function openCreateModal() {
  newServer.value = { templateType: "", name: "" };
  showModal.value = true;
}

async function createContainer() {
  if (!newServer.value.templateType) {
    message.warning("请选择服务器类型");
    return;
  }
  try {
    await api.startContainer({
      templateType: newServer.value.templateType,
      name: newServer.value.name || undefined,
    });
    showModal.value = false;
    message.success("容器已启动");
    await refresh();
  } catch (e: any) {
    message.error(e.message || "创建失败");
  }
}

async function stopContainer(id: string) {
  try {
    await api.stopContainer(id);
    message.success("容器已停止");
    await refresh();
  } catch (e: any) {
    message.error(e.message);
  }
}

async function restartContainer(id: string) {
  try {
    await api.restartContainer(id);
    message.success("容器已重启");
    await refresh();
  } catch (e: any) {
    message.error(e.message);
  }
}

async function removeContainer(id: string) {
  try {
    await api.removeContainer(id);
    message.success("容器已删除");
    await refresh();
  } catch (e: any) {
    message.error(e.message);
  }
}

function getTemplateLabel(type: string): string {
  return templates.value.find((t) => t.type === type)?.label ?? type;
}

onMounted(refresh);
</script>

<template>
  <div>
    <NSpace justify="space-between" align="center" style="margin-bottom: 16px">
      <h2 style="margin: 0">服务器管理</h2>
      <NSpace>
        <NButton @click="refresh" :loading="loading">
          <template #icon><RefreshOutlined /></template>
          刷新
        </NButton>
        <NButton type="primary" @click="openCreateModal">
          <template #icon><PlusOutlined /></template>
          新建服务器
        </NButton>
      </NSpace>
    </NSpace>

    <!-- 容器卡片列表 -->
    <NEmpty v-if="containers.length === 0 && !loading" description="暂无容器，点击「新建服务器」开始">
    </NEmpty>

    <NSpace vertical>
      <NCard v-for="c in containers" :key="c.id" size="small">
        <NSpace justify="space-between" align="center">
          <NSpace align="center" size="large">
            <NTag :type="c.status === 'running' ? 'success' : 'error'" round>
              {{ c.status === "running" ? "运行中" : "已停止" }}
            </NTag>
            <div>
              <div>
                <strong>{{ c.name }}</strong>
                <NTag size="small" style="margin-left: 8px">{{ getTemplateLabel(c.serverType) }}</NTag>
              </div>
              <div style="font-size: 12px; opacity: 0.5; margin-top: 2px">
                镜像: {{ c.image }} | ID: {{ c.id.substring(0, 12) }}
              </div>
              <div style="font-size: 12px; opacity: 0.5">
                端口: {{ Object.entries(c.ports).map(([k, v]) => `${v}→${k}`).join(", ") }}
              </div>
            </div>
          </NSpace>

          <NSpace>
            <NButton
              v-if="c.status === 'running'"
              size="small"
              type="warning"
              @click="stopContainer(c.id)"
            >
              <template #icon><StopOutlined /></template>
              停止
            </NButton>
            <NButton
              v-if="c.status === 'running'"
              size="small"
              @click="restartContainer(c.id)"
            >
              <template #icon><RefreshOutlined /></template>
              重启
            </NButton>
            <NPopconfirm @positive-click="removeContainer(c.id)">
              <template #trigger>
                <NButton size="small" type="error">
                  <template #icon><DeleteOutlined /></template>
                  删除
                </NButton>
              </template>
              确认删除容器 {{ c.name }}？
            </NPopconfirm>
          </NSpace>
        </NSpace>
      </NCard>
    </NSpace>

    <!-- 新建服务器弹窗 -->
    <NModal v-model:show="showModal" preset="dialog" title="新建测试服务器" positive-text="创建" negative-text="取消"
      @positive-click="createContainer">
      <NForm label-placement="left" label-width="80">
        <NFormItem label="服务器类型">
          <NSelect v-model:value="newServer.templateType" :options="templateOptions" placeholder="选择服务器类型" />
        </NFormItem>
        <NFormItem label="容器名称">
          <NInput v-model:value="newServer.name" placeholder="留空自动生成" />
        </NFormItem>
      </NForm>
    </NModal>
  </div>
</template>
