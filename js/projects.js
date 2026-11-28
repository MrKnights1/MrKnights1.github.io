import { observeReveal } from '/js/reveal.js';

const GITHUB_USER = 'MrKnights1';
const EXCLUDED_REPOS = new Set([GITHUB_USER, `${GITHUB_USER}.github.io`].map((name) => name.toLowerCase()));
const PROJECT_LIMIT = 6;
const TOPIC_LIMIT = 3;
const ICONS = '/assets/icons.svg';
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Replaces the saved project cards in [data-projects] with live data from the GitHub API.
 * If the API fails, the saved cards stay and a warning is logged.
 */
export async function initProjects() {
    const list = document.querySelector('[data-projects]');

    let repos;
    try {
        repos = await fetchRepos();
    } catch (error) {
        console.warn('Live GitHub projects are unavailable; showing the saved list.', error);
        return;
    }

    const projects = selectProjects(repos);
    if (projects.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'projects-empty';
        empty.textContent = 'No public projects yet.';
        list.replaceChildren(empty);
        return;
    }

    const cards = projects.map(renderCard);
    list.replaceChildren(...cards);
    observeReveal(cards);
}

async function fetchRepos() {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100`, {
        headers: { Accept: 'application/vnd.github+json' },
    });
    if (!response.ok) {
        throw new Error(`GitHub API responded ${response.status} ${response.statusText}`);
    }
    return response.json();
}

/** Own, active repos ranked by stars, then by most recent push. */
function selectProjects(repos) {
    return repos
        .filter((repo) => !repo.fork && !repo.archived && !EXCLUDED_REPOS.has(repo.name.toLowerCase()))
        .filter((repo) => isGitHubUrl(repo.html_url))
        .sort((a, b) => b.stargazers_count - a.stargazers_count || Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
        .slice(0, PROJECT_LIMIT);
}

function isGitHubUrl(value) {
    try {
        return new URL(value).origin === 'https://github.com';
    } catch {
        return false;
    }
}

function renderCard(repo) {
    const card = element('li', 'project reveal');

    const name = element('h3', 'project-name');
    const link = element('a', 'project-link', repo.name);
    link.href = repo.html_url;
    name.append(link);
    card.append(name, icon('i-external-link', 'project-external'));

    if (repo.description) {
        card.append(element('p', 'project-description', repo.description));
    }

    const topics = (repo.topics ?? []).filter((topic) => topic !== repo.name.toLowerCase()).slice(0, TOPIC_LIMIT);
    if (topics.length > 0) {
        const list = element('ul', 'project-topics');
        list.append(...topics.map((topic) => element('li', '', topic)));
        card.append(list);
    }

    const meta = element('p', 'project-meta');
    if (repo.language) {
        const language = element('span', 'project-language');
        const dot = element('span', 'language-dot');
        dot.dataset.language = repo.language;
        dot.setAttribute('aria-hidden', 'true');
        language.append(dot, repo.language);
        meta.append(language);
    }
    meta.append(
        stat('i-star', repo.stargazers_count, 'star'),
        stat('i-git-fork', repo.forks_count, 'fork'),
    );
    card.append(meta);

    return card;
}

function stat(iconId, count, noun) {
    const span = element('span', 'project-stat');
    span.append(icon(iconId), String(count), element('span', 'sr-only', ` ${noun}${count === 1 ? '' : 's'}`));
    return span;
}

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) {
        node.className = className;
    }
    if (text !== undefined) {
        node.textContent = text;
    }
    return node;
}

function icon(id, extraClass = '') {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', `icon ${extraClass}`.trim());
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `${ICONS}#${id}`);
    svg.append(use);
    return svg;
}
