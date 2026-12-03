import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // /api로 시작하는 요청은 Spring(8080)으로 넘긴다 (개발할 때만 동작)
      "/api": "http://localhost:8080",
    },
  },
});
