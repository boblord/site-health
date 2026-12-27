# site-health

A website can stop meeting basic standards without anything looking wrong. A certificate stops renewing. A `security.txt` file expires. A redesign drops a security header. A dependency with a known security defect stays in place. The site still loads, so nothing tells its owner. site-health writes down what a well-kept website must do, checks each site against that list every week, and keeps a GitHub issue open for each site that falls short, so the owner hears about a problem soon after it starts.

It has two parts:

- **The standards.** [STANDARDS.md](STANDARDS.md) defines the rules: HTTPS and security headers, a current `security.txt`, email-spoofing protection in DNS, a working sitemap and 404 page, link previews, accessibility basics, and dependency upkeep. Each rule has an id, a reason, a fix, and an authoritative source (RFCs, CISA, OWASP, MDN, WCAG, Google Search Central). A written list means every site is judged the same way, and a failing check says what to fix and why.
- **The checker.** It looks at a site from the outside, the way any visitor or scanner does, and needs no access to the site's host or code. That makes it work with any host and any way of building a site. A second set of checks runs inside a site's repository on pull requests, to catch a problem before it is published.

## How it runs

- **Weekly, from a private repository of your own:** list your sites in a `sites.yml` there and add [templates/central-weekly.yml](templates/central-weekly.yml). It checks every listed site and keeps one issue per site in that repository up to date. It comments when the list of problems changes, so GitHub notifies you, and closes the issue when everything passes. The list and the results stay private; this repository names no sites.
- **On pull requests, in each site's repository:** the reusable workflow [.github/workflows/site-check.yml](.github/workflows/site-check.yml) runs the repository checks (dependency vulnerabilities, lockfile, Dependabot). It starts in warning mode and can be switched to block merges once a site passes.
- **Or from a site's own repository:** a single site can run the weekly live check from its own repository instead, with results there.

[docs/adopting.md](docs/adopting.md) explains how to connect a site.

## Run it yourself

Requires Node.js 22.12 or newer.

```sh
npx --yes github:boblord/site-health#v2 check https://example.org
```

Or from a clone:

```sh
npm ci
node bin/site-health.js check https://example.org          # one live site
node bin/site-health.js run --config sites.yml             # every site in a list (see templates/sites.yml)
node bin/site-health.js repo path/to/site-repo             # repository checks
```

Options: `--md file` and `--json file` save the report, `--sample N` sets how many sitemap pages to check (default 100), `--skip HTTPS-1,HTTPS-2` skips rules, `--exceptions file.yml` applies a site's exceptions (to `check` and `repo`), `--repo owner/name` also runs the upkeep checks on the site's repository (UPKEEP-1 to UPKEEP-3), and `--enforce` exits with status 1 when a required check fails.

The checker sends a neutral User-Agent (`site-health-checker/1`), looks up DNS through Google Public DNS over HTTPS, and needs no credentials except `GITHUB_TOKEN` when it manages issues, and a token that can read a private repository for the upkeep checks.

## Using it for your own sites

Everything here is generic. To use it for your own sites, either:

- **Call the reusable workflow** from your site's repository, pointing at this repository (see [templates/site-health.yml](templates/site-health.yml)). Your results stay in your repository.
- **Fork it** to change the standards or keep your own central list. In a fork, update `site-health-repo` in the templates and set `SITE_HEALTH_STANDARDS_URL` so report links point to your copy of `STANDARDS.md`.

Some rules reflect this project's choices (for example, a DMARC policy of reject and a current copyright year). A site can be excused from any rule with a written reason; see [STANDARDS.md](STANDARDS.md).

## Development

`npm test` runs the unit tests. They also check that every rule in [src/rules.js](src/rules.js) has a section in [STANDARDS.md](STANDARDS.md) and the other way around.

| Path | What it is |
| --- | --- |
| `STANDARDS.md` | The rules, in prose |
| `src/rules.js` | The rules, as data: id, title, level, version |
| `src/live.js` | Live checks against a URL |
| `src/repo.js` | Repository checks |
| `src/upkeep.js` | Repository upkeep: pull requests, Dependabot, branches (UPKEEP-1 to UPKEEP-3) |
| `src/analyze.js` | Pure functions that judge headers, records, and pages |
| `src/net.js` | HTTP, DNS over HTTPS, and certificate helpers |
| `src/report.js` | Scoring, exceptions, and Markdown reports |
| `src/issues.js` | Keeps one GitHub issue per site up to date |
| `templates/` | Files to copy into a site repository |

## License

MIT. See [LICENSE](LICENSE).
