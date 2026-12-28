import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// The screens used to live under /d; links already shared still work.
	redirects: async () => [
		{ source: "/d", destination: "/", permanent: false },
		{ source: "/d/:path*", destination: "/:path*", permanent: false },
	],
	devIndicators: false, // its button covers "Sample data only" in demos
	turbopack: {
		rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
	},
};

export default nextConfig;
