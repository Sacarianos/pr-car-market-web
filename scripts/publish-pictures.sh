#!/usr/bin/env bash
# Save pictures on the `pr-evidence` branch and show them in one comment on the pull request.
#
#   PR=12 SHA=abc123 GITHUB_REPOSITORY=owner/repo scripts/publish-pictures.sh <picture folder>
#
# With DRY_RUN=1 it prints the comment and publishes nothing.
set -euo pipefail

pictures=$(realpath "$1")
marker="<!-- before-and-after -->"
MOST=40 # a GitHub comment holds 65,536 characters
[[ "$PR" =~ ^[0-9]+$ && "$SHA" =~ ^[0-9a-f]+$ ]]
folder="pr-$PR/${SHA:0:12}"

# The files come from the pull request, so take only what a picture of ours looks like.
while IFS= read -r file; do
  name=$(basename "$file")
  if [ -L "$file" ] || ! [ -f "$file" ] || ! [[ "$name" =~ ^[a-z0-9-]+\.(computer|phone)\.(before|after)\.png$ ]] ||
    [ "$(head -c 8 "$file" | od -An -tx1 | tr -d ' ')" != 89504e470d0a1a0a ] ||
    [ "$(stat -c %s "$file")" -gt 8000000 ]; then
    echo "Not one of our pictures: $name" >&2
    exit 1
  fi
done < <(find "$pictures" -mindepth 1)

title() { # "en-deals" becomes "Deals, English"
  local page=${1#en-} language=Spanish
  if [[ "$1" =~ ^en(-|$) ]]; then language=English; fi
  if [ "$page" = en ]; then page=start; fi
  echo "${page^}, $language"
}

cell() { # <file name> <width> <text when there is no picture>
  if [ -f "$pictures/$1" ]; then
    local url="https://raw.githubusercontent.com/$GITHUB_REPOSITORY/pr-evidence/$folder/$1"
    printf '<a href="%s"><img src="%s" width="%s"></a>' "$url" "$url" "$2"
  else
    printf '%s' "$3"
  fi
}

names=$(find "$pictures" -name '*.png' -printf '%f\n' | sed -E 's/\.(before|after)\.png$//' | sort -u)
comment="$marker"$'\n'"## Before and after"$'\n\n'
if [ -z "$names" ]; then
  comment+="Every page looks exactly the same as before, on a phone and on a computer."
else
  comment+="Only pages that look different are here. Click a picture to see it full size."$'\n'
  for name in $(head -n "$MOST" <<< "$names"); do
    page=${name%.*}
    screen=${name##*.}
    width=$([ "$screen" = phone ] && echo 260 || echo 440)
    comment+=$'\n'"**$(title "$page")**, on a ${screen}"$'\n\n'"| Before | After |"$'\n'"|---|---|"$'\n'
    comment+="| $(cell "$name.before.png" "$width" "This page is new") "
    comment+="| $(cell "$name.after.png" "$width" "This page is gone") |"$'\n'
  done
  left_out=$(($(wc -l <<< "$names") - MOST))
  if [ "$left_out" -gt 0 ]; then
    comment+=$'\n'"$left_out more changed too. GitHub can't fit them all here: see [every picture](https://github.com/$GITHUB_REPOSITORY/tree/pr-evidence/$folder)."
  fi
fi
comment+=$'\n\n'"<sub>Taken from commit ${SHA:0:7}.</sub>"

if [ -n "${DRY_RUN:-}" ]; then
  echo "$comment"
  exit 0
fi

# The branch is always one commit with the pictures of the last 30 pull requests, so it stays small.
# Steps are joined with && because bash ignores `set -e` in a function that is followed by ||.
publish() {
  local work last url="https://github.com/$GITHUB_REPOSITORY.git"
  work=$(mktemp -d) && last=$(git ls-remote "$url" refs/heads/pr-evidence) && last=${last%%$'\t'*} &&
    git init --quiet -b pr-evidence "$work" &&
    if [ -n "$last" ]; then
      git -C "$work" fetch --quiet --depth 1 "$url" "$last" &&
        git -C "$work" read-tree -u --reset FETCH_HEAD
    fi &&
    # Drop this pull request's older pictures, and everything but the 29 newest of the others.
    find "$work" -maxdepth 1 -name 'pr-*' -printf '%f\n' | sort -t- -k2 -rn |
    awk -v mine="pr-$PR" '$0 == mine || ++others > 29' | (cd "$work" && xargs rm -rf --) &&
    mkdir -p "$work/$folder" &&
    cp "$pictures"/*.png "$work/$folder/" &&
    git -C "$work" add -A &&
    git -C "$work" -c user.name="github-actions[bot]" \
      -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
      commit --quiet --allow-empty -m "Pictures of the latest pull requests" &&
    # Refused if another pull request added its pictures in the meantime. Then start over.
    git -C "$work" push --quiet --force-with-lease="pr-evidence:$last" "$url" pr-evidence
}

if [ -n "$names" ]; then
  gh auth setup-git
  publish || publish || publish
fi

old=$(gh api --paginate "repos/$GITHUB_REPOSITORY/issues/$PR/comments" \
  --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"$marker\"))) | .id" |
  head -1)
if [ -n "$old" ]; then
  gh api --silent -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$old" -f body="$comment"
else
  gh api --silent "repos/$GITHUB_REPOSITORY/issues/$PR/comments" -f body="$comment"
fi
