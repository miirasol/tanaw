import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	devIndicators: false, // its button covers "Sample data only" in demos
	turbopack: {
		rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
	},
};

export default nextConfig;
