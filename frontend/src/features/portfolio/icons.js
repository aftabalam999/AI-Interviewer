/**
 * icons.js — picks an icon for a skill, a project or a link.
 *
 * Known tools get their own logo (Simple Icons, CC0); everything else gets a
 * line icon that fits the words in it.
 */

import {
  siAndroid, siAngular, siAnsible, siApachekafka, siApple, siArduino, siAutocad, siBehance, siBlender, siBootstrap,
  siC, siCloudflare, siCplusplus, siCss, siCypress, siDart, siDjango, siDocker, siDotnet, siDribbble, siElasticsearch,
  siExpress, siFacebook, siFastapi, siFigma, siFirebase, siFlask, siFlutter, siGit, siGithub, siGitlab, siGnubash, siGo,
  siGoogleanalytics, siGooglecloud, siGrafana, siGraphql, siHtml5, siHubspot, siInstagram, siJavascript, siJenkins,
  siJest, siJira, siJupyter, siKaggle, siKotlin, siKubernetes, siLaravel, siLeetcode, siLinux, siMedium, siMongodb,
  siMysql, siNestjs, siNetlify, siNextdotjs, siNginx, siNodedotjs, siNotion, siNpm, siNumpy, siOpencv, siOpenjdk,
  siPandas, siPhp, siPostgresql, siPostman, siPrisma, siPrometheus, siPython, siPytorch, siQuickbooks, siR,
  siRaspberrypi, siReact, siRedis, siRedux, siRuby, siRust, siSap, siSass, siScikitlearn, siSelenium, siShopify,
  siSketch, siSocketdotio, siSpring, siSpringboot, siSqlite, siStackoverflow, siSupabase, siSvelte, siSwift,
  siTailwindcss, siTensorflow, siTerraform, siThreedotjs, siTrello, siTypescript, siUbuntu, siUnity, siUnrealengine,
  siVercel, siVite, siVuedotjs, siWebpack, siWordpress, siX, siYoutube, siZoho,
} from 'simple-icons';
import { LINE_ICONS } from './lineIcons.js';

const LOGOS = {
  android: siAndroid, angular: siAngular, angularjs: siAngular, ansible: siAnsible, kafka: siApachekafka,
  apachekafka: siApachekafka, ios: siApple, macos: siApple, arduino: siArduino, autocad: siAutocad, blender: siBlender,
  bootstrap: siBootstrap, c: siC, cloudflare: siCloudflare, 'c++': siCplusplus, cpp: siCplusplus, css: siCss, css3: siCss,
  cypress: siCypress, dart: siDart, django: siDjango, docker: siDocker, '.net': siDotnet, dotnet: siDotnet,
  elasticsearch: siElasticsearch, express: siExpress, expressjs: siExpress, fastapi: siFastapi, figma: siFigma,
  firebase: siFirebase, flask: siFlask, flutter: siFlutter, git: siGit, github: siGithub, gitlab: siGitlab,
  bash: siGnubash, shell: siGnubash, shellscripting: siGnubash, go: siGo, golang: siGo, googleanalytics: siGoogleanalytics,
  gcp: siGooglecloud, googlecloud: siGooglecloud, grafana: siGrafana, graphql: siGraphql, html: siHtml5, html5: siHtml5,
  hubspot: siHubspot, javascript: siJavascript, js: siJavascript, jenkins: siJenkins, jest: siJest, jira: siJira,
  jupyter: siJupyter, jupyternotebook: siJupyter, kotlin: siKotlin, kubernetes: siKubernetes, k8s: siKubernetes,
  laravel: siLaravel, linux: siLinux, mongodb: siMongodb, mongo: siMongodb, mysql: siMysql, nestjs: siNestjs,
  netlify: siNetlify, nextjs: siNextdotjs, next: siNextdotjs, nginx: siNginx, node: siNodedotjs, nodejs: siNodedotjs,
  notion: siNotion, npm: siNpm, numpy: siNumpy, opencv: siOpencv, java: siOpenjdk, corejava: siOpenjdk, pandas: siPandas,
  php: siPhp, postgresql: siPostgresql, postgres: siPostgresql, postman: siPostman, prisma: siPrisma,
  prometheus: siPrometheus, python: siPython, python3: siPython, pytorch: siPytorch, quickbooks: siQuickbooks, r: siR,
  raspberrypi: siRaspberrypi, react: siReact, reactjs: siReact, reactnative: siReact, redis: siRedis, redux: siRedux,
  ruby: siRuby, rust: siRust, sap: siSap, sass: siSass, scss: siSass, scikitlearn: siScikitlearn, sklearn: siScikitlearn,
  selenium: siSelenium, shopify: siShopify, sketch: siSketch, socketio: siSocketdotio, spring: siSpring,
  springboot: siSpringboot, sqlite: siSqlite, supabase: siSupabase, svelte: siSvelte, swift: siSwift,
  tailwind: siTailwindcss, tailwindcss: siTailwindcss, tensorflow: siTensorflow, terraform: siTerraform,
  threejs: siThreedotjs, trello: siTrello, typescript: siTypescript, ts: siTypescript, ubuntu: siUbuntu, unity: siUnity,
  unrealengine: siUnrealengine, vercel: siVercel, vite: siVite, vue: siVuedotjs, vuejs: siVuedotjs, webpack: siWebpack,
  wordpress: siWordpress, zoho: siZoho, zohobooks: siZoho,
};

const SITES = {
  'github.com': siGithub, 'gitlab.com': siGitlab, 'behance.net': siBehance, 'dribbble.com': siDribbble,
  'instagram.com': siInstagram, 'facebook.com': siFacebook, 'x.com': siX, 'twitter.com': siX, 'youtube.com': siYoutube,
  'medium.com': siMedium, 'kaggle.com': siKaggle, 'leetcode.com': siLeetcode, 'stackoverflow.com': siStackoverflow,
};

// The first match wins, so narrow words come before broad ones
const BY_WORDS = [
  [/payment|budget|expense|billing|money|bank|financ|account|tax|audit|gst|tally|excel|spreadsheet|payroll|budgeting/i, 'calculator'],
  [/shop|store|commerce|retail|cart|sales|crm/i, 'shoppingBag'],
  [/travel|tour|trip|flight|hotel/i, 'plane'],
  [/\bmaps?\b|location|geograph|gis\b/i, 'mapPin'],
  [/health|medical|patient|nurs|clinic|hospital|fitness|first aid/i, 'heartPulse'],
  [/food|recipe|cook|kitchen|restaurant/i, 'utensils'],
  [/music|audio|song|sound/i, 'music'],
  [/photo|video|film|camera|premiere|after effects/i, 'camera'],
  [/legal|law|contract|compliance|litigation/i, 'scale'],
  [/market|seo\b|advertis|campaign|brand|social media/i, 'megaphone'],
  [/design|illustrat|photoshop|canva|\bui\b|\bux\b|creative|adobe/i, 'palette'],
  [/writ|editing|copy|content|blog|journal/i, 'penTool'],
  [/teach|educat|student|school|learn(?!ing\b)|train|course|study|curriculum/i, 'bookOpen'],
  [/chat|communicat|speak|present|negotiat|messag/i, 'messageCircle'],
  [/english|hindi|french|german|spanish|tamil|telugu|marathi|bengali|urdu|language(?!s? model)/i, 'languages'],
  [/team|leader|manage|people|\bhr\b|recruit|client|customer|collaborat|mentor/i, 'users'],
  [/secur|auth|encrypt|penetration/i, 'shield'],
  [/machine learning|deep learning|\bai\b|\bml\b|\bnlp\b|neural|robot|iot\b|embedded|electronic/i, 'cpu'],
  [/sql|database|data ?base|oracle|warehouse|\betl\b/i, 'database'],
  [/data|analy|statist|report|dashboard|power ?bi|tableau|forecast/i, 'barChart3'],
  [/cloud|aws|azure|devops|deploy|server|ci\/cd/i, 'cloud'],
  [/mobile|app\b|ios|android/i, 'smartphone'],
  [/research|search|test|debug|quality/i, 'search'],
  [/plan|organi[sz]|schedul|agile|scrum|project|task/i, 'clipboardList'],
  [/web|site|internet|browser/i, 'globe'],
  [/api|code|programming|software|develop|algorithm|framework|script/i, 'code'],
  [/word|document|office|typing/i, 'fileText'],
  [/tool|repair|mechanic|install|maint/i, 'wrench'],
];

/** A line icon by name. */
export const icon = (name) =>
  `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[name]}</svg>`;

const logo = ({ path }) => `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;

const own = (map, key) => (Object.hasOwn(map, key) ? map[key] : undefined);

const findLogo = (text) => own(LOGOS, text.toLowerCase().replace(/\(.*?\)/g, '').replace(/(?!^)\.(?=js|io)|[\s_-]/g, ''));

const byWords = (text) => BY_WORDS.find(([pattern]) => pattern.test(text))?.[1];

/** The logo of a tool, or an icon for the skill or the group it belongs to. */
export const skillIcon = (skill, category = '') => {
  const found = findLogo(skill);
  return found ? logo(found) : icon(byWords(skill) ?? byWords(category) ?? 'target');
};

/** An icon for what a project is about. */
export const projectIcon = (project) => icon(byWords(project.name || '') ?? byWords(project.description || '') ?? byWords(project.tech || '') ?? 'layers');

/** An icon for a link, from its address. */
export const linkIcon = (href) => {
  if (href.startsWith('mailto:')) return icon('mail');
  if (href.startsWith('tel:')) return icon('phone');
  const host = href.replace(/^https?:\/\/(www\.)?/, '').split(/[/?#]/)[0].toLowerCase();
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) return icon('linkedin');
  const site = own(SITES, host);
  return site ? logo(site) : icon('globe');
};
