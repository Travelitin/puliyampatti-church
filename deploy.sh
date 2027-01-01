#!/bin/sh
# First run: makes the GitHub repo, pushes, and creates the free Render static site.
# Later runs: pushes your changes and redeploys.
#   sh deploy.sh            uses the name puliyampatti-stantonys
#   sh deploy.sh my-name    uses another name
set -eu
cd "$(dirname "$0")"
NAME="${1:-puliyampatti-stantonys}"
say() { printf '\n> %s\n' "$1"; }

for tool in gh render; do
  command -v "$tool" >/dev/null 2>&1 && continue
  command -v brew >/dev/null 2>&1 || { echo "Install Homebrew from https://brew.sh first, then run this again."; exit 1; }
  say "Installing $tool"
  brew install "$tool"
done

gh auth status >/dev/null 2>&1 || { say "Sign in to GitHub"; gh auth login --web --git-protocol https; }
gh auth setup-git

if [ -n "$(git status --porcelain)" ]; then
  git config user.email >/dev/null || { git config user.name "Church site"; git config user.email "church-site@localhost"; }
  git add -A
  git commit -qm "Update site"
fi

if git remote get-url origin >/dev/null 2>&1; then
  say "Pushing to GitHub"
  git push -u origin main
else
  say "Creating the GitHub repo $NAME"
  gh repo create "$NAME" --public --source=. --remote=origin --push
fi
REPO=$(gh repo view --json url -q .url)

render whoami -o text >/dev/null 2>&1 || { say "Sign in to Render"; render login; }

if [ ! -s .render-service ]; then
  say "Choose your Render workspace"
  render workspace set
  say "Creating the Render site"
  render services create --name "$NAME" --type static_site --repo "$REPO" --branch main \
    --build-command "sh build.sh" --publish-directory dist --confirm -o json > .render-create.json || {
      cat .render-create.json; rm -f .render-create.json; exit 1; }
  ID=$(grep -oE 'srv-[a-z0-9]+' .render-create.json | head -n 1)
  URL=$(grep -oE 'https://[a-z0-9-]+\.onrender\.com' .render-create.json | head -n 1 || true)
  [ -n "$ID" ] || { echo "Render answered without a service id:"; cat .render-create.json; exit 1; }
  printf '%s\n%s\n' "$ID" "$URL" > .render-service
  rm -f .render-create.json
else
  say "Redeploying on Render"
  WORKSPACE=$(sed -n 3p .render-service)
  [ -z "$WORKSPACE" ] || render workspace set "$WORKSPACE" --confirm -o text >/dev/null || true
  render deploys create "$(sed -n 1p .render-service)" --wait --confirm -o text
fi

URL=$(sed -n 2p .render-service)
if [ -z "$URL" ]; then
  echo "Done. Your address is at the top of the service page on https://dashboard.render.com"
  exit 0
fi
say "Waiting for the site to answer"
n=0
until curl -fsS "$URL/" 2>/dev/null | grep -q "$URL/img/preview.jpg"; do
  n=$((n + 1))
  [ "$n" -lt 40 ] || { echo "Not up yet. Check the deploy on https://dashboard.render.com"; exit 1; }
  sleep 6
done
printf '\nYour site is live: %s/\n' "$URL"
