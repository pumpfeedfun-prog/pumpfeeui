# Fix: Vercel blocked deploy (commit author)

Vercel blocks deploys when the commit author is not a GitHub user with access to the Vercel project (common on Hobby + private repos).

## 1. Set PumpFeed git identity (this repo only)

From `pumpfeed-next`:

```bash
git config user.name "pumpfeedfun-prog"
git config user.email "YOUR_GITHUB_EMAIL"
```

Use the email from [GitHub → Settings → Emails](https://github.com/settings/emails) for the account that owns the Vercel project (or your `@users.noreply.github.com` address).

## 2. Rewrite commits and push

```bash
git rebase --root --exec "git commit --amend --reset-author --no-edit"
git push --force-with-lease origin main
```

Only push to `https://github.com/pumpfeedfun-prog/pumpfeeui` — not AMMForge.

## 3. Vercel Hobby + private repo

The deploying GitHub user must own the Vercel project. Collaborators on private repos require Vercel Pro.
