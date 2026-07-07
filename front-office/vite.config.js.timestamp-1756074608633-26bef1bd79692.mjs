// vite.config.js
import { defineConfig } from "file:///C:/professional/2K%20Media/II.develepment/smart%20farm/Oss-chatboat/front-office/node_modules/vite/dist/node/index.js";
import react from "file:///C:/professional/2K%20Media/II.develepment/smart%20farm/Oss-chatboat/front-office/node_modules/@vitejs/plugin-react/dist/index.mjs";
import path from "path";
import tagger from "file:///C:/professional/2K%20Media/II.develepment/smart%20farm/Oss-chatboat/front-office/node_modules/@dhiwise/component-tagger/dist/index.mjs";
var vite_config_default = defineConfig({
  plugins: [react(), tagger()],
  build: {
    outDir: "build"
  },
  resolve: {
    alias: {
      "@": path.resolve("./src"),
      "@components": path.resolve("./src/components"),
      "@pages": path.resolve("./src/pages"),
      "@assets": path.resolve("./src/assets"),
      "@constants": path.resolve("./src/constants"),
      "@styles": path.resolve("./src/styles")
    }
  },
  server: {
    port: "4028",
    host: "0.0.0.0",
    strictPort: true,
    allowedHosts: [".amazonaws.com", ".builtwithrocket.new"]
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCJDOlxcXFxwcm9mZXNzaW9uYWxcXFxcMksgTWVkaWFcXFxcSUkuZGV2ZWxlcG1lbnRcXFxcc21hcnQgZmFybVxcXFxPc3MtY2hhdGJvYXRcXFxcZnJvbnQtb2ZmaWNlXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCJDOlxcXFxwcm9mZXNzaW9uYWxcXFxcMksgTWVkaWFcXFxcSUkuZGV2ZWxlcG1lbnRcXFxcc21hcnQgZmFybVxcXFxPc3MtY2hhdGJvYXRcXFxcZnJvbnQtb2ZmaWNlXFxcXHZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9DOi9wcm9mZXNzaW9uYWwvMkslMjBNZWRpYS9JSS5kZXZlbGVwbWVudC9zbWFydCUyMGZhcm0vT3NzLWNoYXRib2F0L2Zyb250LW9mZmljZS92aXRlLmNvbmZpZy5qc1wiOy8vIHZpdGUuY29uZmlnLmpzXHJcbmltcG9ydCB7IGRlZmluZUNvbmZpZyB9IGZyb20gJ3ZpdGUnO1xyXG5pbXBvcnQgcmVhY3QgZnJvbSAnQHZpdGVqcy9wbHVnaW4tcmVhY3QnO1xyXG5pbXBvcnQgcGF0aCBmcm9tICdwYXRoJztcclxuaW1wb3J0IHRhZ2dlciBmcm9tIFwiQGRoaXdpc2UvY29tcG9uZW50LXRhZ2dlclwiO1xyXG5cclxuLy8gaHR0cHM6Ly92aXRlanMuZGV2L2NvbmZpZy9cclxuZXhwb3J0IGRlZmF1bHQgZGVmaW5lQ29uZmlnKHtcclxuICBwbHVnaW5zOiBbcmVhY3QoKSx0YWdnZXIoKV0sXHJcbiAgYnVpbGQ6IHtcclxuICAgIG91dERpcjogXCJidWlsZFwiLFxyXG4gIH0sXHJcbiAgcmVzb2x2ZToge1xyXG4gICAgYWxpYXM6IHtcclxuICAgICAgJ0AnOiBwYXRoLnJlc29sdmUoJy4vc3JjJyksXHJcbiAgICAgICdAY29tcG9uZW50cyc6IHBhdGgucmVzb2x2ZSgnLi9zcmMvY29tcG9uZW50cycpLFxyXG4gICAgICAnQHBhZ2VzJzogcGF0aC5yZXNvbHZlKCcuL3NyYy9wYWdlcycpLFxyXG4gICAgICAnQGFzc2V0cyc6IHBhdGgucmVzb2x2ZSgnLi9zcmMvYXNzZXRzJyksXHJcbiAgICAgICdAY29uc3RhbnRzJzogcGF0aC5yZXNvbHZlKCcuL3NyYy9jb25zdGFudHMnKSxcclxuICAgICAgJ0BzdHlsZXMnOiBwYXRoLnJlc29sdmUoJy4vc3JjL3N0eWxlcycpLFxyXG4gICAgfSxcclxuICB9LFxyXG4gIHNlcnZlcjoge1xyXG4gICAgcG9ydDogXCI0MDI4XCIsXHJcbiAgICBob3N0OiBcIjAuMC4wLjBcIixcclxuICAgIHN0cmljdFBvcnQ6IHRydWUsXHJcbiAgICBhbGxvd2VkSG9zdHM6IFsnLmFtYXpvbmF3cy5jb20nLCAnLmJ1aWx0d2l0aHJvY2tldC5uZXcnXVxyXG4gIH1cclxufSk7XHJcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFDQSxTQUFTLG9CQUFvQjtBQUM3QixPQUFPLFdBQVc7QUFDbEIsT0FBTyxVQUFVO0FBQ2pCLE9BQU8sWUFBWTtBQUduQixJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsTUFBTSxHQUFFLE9BQU8sQ0FBQztBQUFBLEVBQzFCLE9BQU87QUFBQSxJQUNMLFFBQVE7QUFBQSxFQUNWO0FBQUEsRUFDQSxTQUFTO0FBQUEsSUFDUCxPQUFPO0FBQUEsTUFDTCxLQUFLLEtBQUssUUFBUSxPQUFPO0FBQUEsTUFDekIsZUFBZSxLQUFLLFFBQVEsa0JBQWtCO0FBQUEsTUFDOUMsVUFBVSxLQUFLLFFBQVEsYUFBYTtBQUFBLE1BQ3BDLFdBQVcsS0FBSyxRQUFRLGNBQWM7QUFBQSxNQUN0QyxjQUFjLEtBQUssUUFBUSxpQkFBaUI7QUFBQSxNQUM1QyxXQUFXLEtBQUssUUFBUSxjQUFjO0FBQUEsSUFDeEM7QUFBQSxFQUNGO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixNQUFNO0FBQUEsSUFDTixZQUFZO0FBQUEsSUFDWixjQUFjLENBQUMsa0JBQWtCLHNCQUFzQjtBQUFBLEVBQ3pEO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
