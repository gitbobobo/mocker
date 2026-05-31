import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import Dashboard from "./views/Dashboard.vue";
import Generator from "./views/Generator.vue";
import Servers from "./views/Servers.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "dashboard", component: Dashboard },
    { path: "/generator", name: "generator", component: Generator },
    { path: "/servers", name: "servers", component: Servers },
  ],
});

const app = createApp(App);
app.use(router);
app.mount("#app");
