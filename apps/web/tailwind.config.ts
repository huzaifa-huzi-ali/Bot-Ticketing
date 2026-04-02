import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#13212f",
        mist: "#eef4f8",
        accent: "#e96f2f",
        signal: "#0f766e"
      }
    }
  },
  plugins: []
};

export default config;
