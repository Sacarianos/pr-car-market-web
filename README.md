# Puerto Rico Car Market

**¿Cuánto vale de verdad?** A website that shows what used cars really cost in Puerto Rico, from
thousands of local ads.

Live at [pr-car-market.vercel.app](https://pr-car-market.vercel.app). Under construction. The numbers come from
[pr-car-market](https://github.com/Sacarianos/pr-car-market), which collects the ads twice a week
and does the math.

```bash
pnpm install
pnpm exec playwright install chromium
pnpm dev      # http://localhost:3000
pnpm check    # every check GitHub runs
```

You need Node 26, pnpm, and [gitleaks](https://github.com/gitleaks/gitleaks).

What was decided, and why: [docs/decisions.md](docs/decisions.md).
