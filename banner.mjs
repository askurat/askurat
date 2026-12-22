// Draws the pull request banner at the top of the README, in light and dark.
// The contribution count comes from the public GitHub profile, so no token is needed.
// Run with `node banner.mjs`. The banner workflow runs it every day.

import { writeFile } from 'node:fs/promises';

const user = 'askurat';

// Same colors as tony.skur.at.
const themes = {
	light: { bg: '#ffffff', border: '#d1d9e0', fg: '#1f2328', muted: '#59636e', green: '#1f883d', check: '#1a7f37', blue: '#0969da' },
	dark: { bg: '#0d1117', border: '#3d444d', fg: '#f0f6fc', muted: '#9198a1', green: '#238636', check: '#3fb950', blue: '#4493f8' },
};

const url = `https://github.com/users/${user}/contributions`;
const response = await fetch(url);
if (!response.ok) throw new Error(`GitHub returned ${response.status} for ${url}`);
const total = (await response.text()).match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
if (!total) throw new Error('Could not read the contribution count. GitHub may have changed the page.');

const checks = [
	['experience', '13+ years building software, 2013 to today'],
	['stack', 'Python, TypeScript, React, Django, Rust, AWS'],
	['activity', `${total} GitHub contributions in the last year`],
];

const tick = (x, y, r, c) =>
	`<circle cx="${x}" cy="${y}" r="${r}" fill="${c.check}"/><path transform="translate(${x} ${y}) scale(${r / 10})" d="M-4.5 .5-1.5 3.5 4.5-3" fill="none" stroke="${c.bg}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

function banner(c) {
	const row = ([name, detail], i) => {
		const y = 214 + i * 44;
		return `<path d="M25 ${y}h728" stroke="${c.border}"/>
	${tick(52, y + 22, 8, c)}
	<text x="74" y="${y + 28}" class="mono" font-size="16" fill="${c.fg}">ci / ${name}</text>
	<text x="250" y="${y + 28}" font-size="17" fill="${c.muted}">${detail}</text>`;
	};
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 8 730 340" width="730" height="340">
	<style>
		text { font-family: system-ui, -apple-system, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif }
		.mono { font-family: ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace }
		.bold { font-weight: 600 }
	</style>
	<text x="24" y="42" font-size="34" class="bold" fill="${c.fg}">Tony Skurat: Lead Developer <tspan font-weight="400" fill="${c.muted}">#${total.replace(/,/g, '')}</tspan></text>
	<rect x="24" y="66" width="92" height="36" rx="18" fill="${c.green}"/>
	<g transform="translate(37 75) scale(1.125)" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="3.5" r="1.75"/><circle cx="4" cy="12.5" r="1.75"/><circle cx="12" cy="12.5" r="1.75"/><path d="M4 5.25v5.5M12 10.75V7a2.5 2.5 0 0 0-2.5-2.5H7.5M9 3 7.5 4.5 9 6"/></g>
	<text x="61" y="90" font-size="16" class="bold" fill="#fff">Open</text>
	<text x="130" y="90" font-size="17" fill="${c.muted}"><tspan class="bold" fill="${c.fg}">${user}</tspan> wants to merge into <tspan class="mono" font-size="15" fill="${c.blue}">your-team:main</tspan> from <tspan class="mono" font-size="15" fill="${c.blue}">${user}:lead-developer</tspan></text>
	<rect x="24.5" y="126.5" width="729" height="220" rx="8" fill="${c.bg}" stroke="${c.border}"/>
	${tick(57, 170, 15, c)}
	<text x="86" y="166" font-size="19" class="bold" fill="${c.fg}">All checks have passed</text>
	<text x="86" y="190" font-size="16" fill="${c.muted}">${checks.length} successful checks</text>
	${checks.map(row).join('\n\t')}
</svg>
`;
}

for (const [name, colors] of Object.entries(themes)) {
	await writeFile(new URL(`banner-${name}.svg`, import.meta.url), banner(colors));
}
console.log(`banner: ${total} contributions`);
