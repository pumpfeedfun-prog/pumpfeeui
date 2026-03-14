# Fix: GitHub committer association (unblock Vercel deploy)

Vercel blocks the deployment when the commit author is not linked to a GitHub user. Do this **once** so your next push is from your account:

## 1. Set your GitHub identity in this repo

In a terminal, from the project root (`ammforge-next`), run (replace with your real GitHub email and name):

```bash
git config user.email "YOUR_GITHUB_EMAIL"
git config user.name "YOUR_GITHUB_NAME"
```

- Use the **email** that appears in your [GitHub → Settings → Emails](https://github.com/settings/emails), or your noreply address (e.g. `username@users.noreply.github.com`).
- Use your GitHub **username** or full name for `user.name`.

## 2. Rewrite the latest commit with your identity and push

```bash
git add README.md
git commit --amend --reset-author --no-edit
git push --force-with-lease
```

That makes the latest commit show you as the author. Vercel will redeploy from that push and the deployment should no longer be blocked.

## 3. (Optional) Hobby plan “collaboration” message

If you see *"Hobby teams do not support collaboration. Please upgrade to Pro to add team members"*, that’s a Vercel Hobby limit: only the account owner can be in the “team.” It doesn’t block deploys from your own repo. To add collaborators, you’d need a Pro team or to transfer the project to a personal account and invite no one.
