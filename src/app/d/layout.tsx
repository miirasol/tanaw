import { Hanken_Grotesk, IBM_Plex_Mono, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import "./almanac.css";

const display = Hanken_Grotesk({
	subsets: ["latin"],
	variable: "--font-hanken",
});
const body = Newsreader({ subsets: ["latin"], variable: "--font-newsreader" });
const figure = IBM_Plex_Mono({
	subsets: ["latin"],
	weight: ["400", "600"],
	variable: "--font-plex",
});

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<div className={`${display.variable} ${body.variable} ${figure.variable}`}>
			{children}
		</div>
	);
}
