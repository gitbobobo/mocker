<script setup lang="ts">
import { ref, computed, h } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  NConfigProvider,
  NLayout,
  NLayoutSider,
  NMenu,
  NIcon,
  NMessageProvider,
  darkTheme,
  type MenuOption,
} from "naive-ui";
import {
  ServerOutlined,
  MusicNoteOutlined,
  DashboardOutlined,
} from "./components/icons";

const route = useRoute();
const router = useRouter();
const collapsed = ref(false);

const menuOptions: MenuOption[] = [
  {
    label: "仪表盘",
    key: "dashboard",
    icon: () => h(DashboardOutlined),
  },
  {
    label: "数据生成",
    key: "generator",
    icon: () => h(MusicNoteOutlined),
  },
  {
    label: "服务器管理",
    key: "servers",
    icon: () => h(ServerOutlined),
  },
];

const activeKey = computed(() => route.name as string);

function handleMenuUpdate(key: string) {
  router.push({ name: key });
}
</script>

<template>
  <NConfigProvider :theme="darkTheme">
    <NMessageProvider>
    <NLayout has-sider style="height: 100vh">
      <NLayoutSider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="220"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <div style="padding: 16px; text-align: center">
          <h2 style="margin: 0; font-size: 20px">🎵 Mocker</h2>
          <p v-if="!collapsed" style="margin: 4px 0 0; font-size: 12px; opacity: 0.6">
            音乐服务器测试工具
          </p>
        </div>
        <NMenu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          :value="activeKey"
          @update:value="handleMenuUpdate"
        />
      </NLayoutSider>
      <NLayout>
        <div style="padding: 24px; height: 100%; overflow: auto">
          <router-view />
        </div>
      </NLayout>
    </NLayout>
    </NMessageProvider>
  </NConfigProvider>
</template>
