// 简单的 SVG 图标组件（避免引入 @vicons/antd 的额外依赖）

import { defineComponent, h } from "vue";

function createIcon(pathD: string) {
  return defineComponent({
    name: "SvgIcon",
    render() {
      return h("svg", {
        xmlns: "http://www.w3.org/2000/svg",
        viewBox: "0 0 24 24",
        width: "1em",
        height: "1em",
        fill: "currentColor",
        innerHTML: `<path d="${pathD}"/>`,
      });
    },
  });
}

export const DashboardOutlined = createIcon(
  "M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z",
);

export const MusicNoteOutlined = createIcon(
  "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
);

export const ServerOutlined = createIcon(
  "M20 13H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1v-6c0-.55-.45-1-1-1zM7 19c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM20 3H4c-.55 0-1 .45-1 1v6c0 .55.45 1 1 1h16c.55 0 1-.45 1-1V4c0-.55-.45-1-1-1zM7 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z",
);

export const PlayOutlined = createIcon(
  "M8 5v14l11-7z",
);

export const StopOutlined = createIcon(
  "M6 6h12v12H6z",
);

export const DeleteOutlined = createIcon(
  "M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
);

export const RefreshOutlined = createIcon(
  "M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z",
);

export const PlusOutlined = createIcon(
  "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
);
