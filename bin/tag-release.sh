#!/bin/bash -e

current_branch=$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)
ALLOW_FROM_BRANCH=0
for arg in "$@"; do
  if [[ "$arg" == "--allow-from-branch" ]]; then
    ALLOW_FROM_BRANCH=1
  fi
done
if [[ "$ALLOW_FROM_BRANCH" != "1" && "$current_branch" != "master" && "$current_branch" != "main" ]]; then
  echo "Error: release must be run from 'master' or 'main' branch. Current branch: $current_branch" >&2
  exit 1
fi

function ask_yes_or_no(){
    # Test if there are enough arguments
    if [[ $# -gt 2 ]]; then
        exit 1
    fi

    local message="${1}"
    local y="y"
    local n="N"

    # defaults to no if not otherwise specified
    [[ $2 == "yes" ]] && local default="yes" && y="Y" && n="n" || local default="no"

    read -p "$message ([$y]es or [$n]o): "
    case $(echo $REPLY | tr '[A-Z]' '[a-z]') in
        y|yes) local response="yes" ;;
        *)     local response="no" ;;
    esac
    if [[ $response == "$default" ]] || [[ -z $REPLY ]]; then
        echo $default
    else
        echo $response
    fi
}

function ask(){
    # Test if there are enough arguments
    if [[ $# -ne 1 ]]; then
        exit 1
    fi

    local answer
    local real_answer=""

    while [[ "" == "$real_answer" ]]; do
        read -p "Please type in $1: " answer
        [[ "yes" == $(ask_yes_or_no "Is $answer you final answer?") ]] \
                && real_answer="$answer"
    done

    echo "$real_answer"
}

# Skip-CI suffixes recognized on a release message: this project's own -no-ci, plus
# every keyword GitHub's own native skip-CI mechanism recognizes (push/pull_request
# triggers only, not release/workflow_dispatch -- CI workflows check these too so the
# behavior is consistent everywhere).
SKIP_CI_FLAGS=("-no-ci" "[skip ci]" "[ci skip]" "[no ci]" "[skip actions]" "[actions skip]")
# The one flag CI actually needs to check for: whichever form the user typed, this
# script normalizes the message to end with this before it's ever committed/tagged.
PREFERRED_SKIP_CI_FLAG="[skip ci]"

function strip_skip_ci_suffix(){
    local msg="$1"
    local flag
    for flag in "${SKIP_CI_FLAGS[@]}"; do
        if [[ "$msg" == *"$flag" ]]; then
            msg="${msg%"$flag"}"
            msg="${msg% }"
            break
        fi
    done
    echo "$msg"
}

function message_has_skip_ci(){
    local msg="$1"
    local flag
    for flag in "${SKIP_CI_FLAGS[@]}"; do
        [[ "$msg" == *"$flag" ]] && return 0
    done
    return 1
}

# Normalizes any recognized skip-CI flag to PREFERRED_SKIP_CI_FLAG, so every
# downstream consumer (this script's own publish check, and every reusable-actions
# workflow) only ever needs to test for the one flag this script actually sends.
function normalize_skip_ci(){
    local msg="$1"
    if message_has_skip_ci "$msg"; then
        msg=$(strip_skip_ci_suffix "$msg")
        echo "${msg} ${PREFERRED_SKIP_CI_FLAG}"
    else
        echo "$msg"
    fi
}

# Default publish preference is public
PUBLISH_ACCESS_FLAG="public"


while [[ $# -gt 0 ]]; do
  case "$1" in
    --public)
      PUBLISH_ACCESS_FLAG="public"
      shift
      ;;
    --private)
      PUBLISH_ACCESS_FLAG="private"
      shift
      ;;
    --allow-from-branch)
      shift
      ;;
    --)
      shift
      break
      ;;
    -* )
      # Unknown flag: stop flag parsing so older behavior (treat as TAG) remains
      break
      ;;
    *)
      # first non-flag — stop parsing
      break
      ;;
  esac
done

if [[ $# -ne 0 ]];then
  TAG="$1"
  if [[ -n "$TAG" ]];then
    shift
  fi

  MESSAGE="$*"
fi

echo "Preparing release prerequisites..."
npm run prepare-release

if [[ -z "$MESSAGE" ]];then
  MESSAGE=$(ask "Tag Message (end with -bug/-fix, -breaking or -prerelease to pick the version bump; no matching suffix defaults to minor)")
fi

# Normalize whatever skip-CI flag the user typed (-no-ci or a GitHub native keyword)
# to the one canonical flag before it's committed/tagged/pushed.
MESSAGE=$(normalize_skip_ci "$MESSAGE")

if [[ -z "$TAG" ]];then
  # Derive the semver bump type from the message suffix, ignoring a trailing skip-CI
  # flag (and the space before it, if the user typed "-bug -no-ci" rather than
  # "-bug-no-ci").
  DERIVE_SOURCE=$(strip_skip_ci_suffix "$MESSAGE")
  case "$DERIVE_SOURCE" in
    *-breaking) SUGGESTED_BUMP="major" ;;
    *-bug|*-fix) SUGGESTED_BUMP="patch" ;;
    *-prerelease) SUGGESTED_BUMP="prerelease" ;;
    *) SUGGESTED_BUMP="minor" ;;
  esac

  echo "Listing existing tags..."
  git tag --sort=-taggerdate | head -n 5
  echo "Derived version bump from message: $SUGGESTED_BUMP"
  if [[ "yes" == $(ask_yes_or_no "Use '$SUGGESTED_BUMP' as the version bump?" "yes") ]]; then
    TAG="$SUGGESTED_BUMP"
  else
    while [[ "$TAG" == "" || ! "${TAG}" =~ ^(patch|minor|major|prerelease|v[0-9]+\.[0-9]+\.[0-9]+(\-[0-9a-zA-Z\-]+)?)$ ]]; do
      TAG=$(ask "What should be the new tag? (patch|minor|major|prerelease or v*.*.*[-...])")
    done
  fi
fi

if [[ $(git status --porcelain) ]]; then
  git add .
  git commit -m "$TAG - $MESSAGE - after release preparation"
fi

npm version "$TAG" -m "$MESSAGE"

REMOTE_URL=$(git remote get-url origin)

# for-angular publishes an ng-packagr build (dist/lib has its own package.json); the
# repo root is never what gets published, so it needs a fresh build before that happens.
if message_has_skip_ci "$MESSAGE"; then
  npm run build:prod
fi

if [[ -s .token ]]; then
  # Save current branch and upstream before pushing
  CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
  UPSTREAM=$(git rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null || true)

  # Push using token; omit -u to avoid changing upstream.
  # Strip any embedded credentials from the configured origin before
  # injecting the release token. Some local setups leave origin already
  # rewritten as https://user:token@github.com/..., which breaks curl
  # if we prepend auth a second time.
  PUSH_TARGET="$REMOTE_URL"
  if [[ "$PUSH_TARGET" == http://* || "$PUSH_TARGET" == https://* ]]; then
    PUSH_TARGET="${PUSH_TARGET#*://}"
    PUSH_TARGET="${PUSH_TARGET#*@}"
    # R2-12: talk with Tiago about this. The token used to be embedded in the push URL,
    # which lands in process argv (world-readable via /proc/<pid>/cmdline on shared hosts
    # during the push). Passed instead via an env-sourced http.extraheader (Basic auth,
    # same semantics GitHub already accepts from the URL form) so it only lives in
    # /proc/<pid>/environ, readable solely by the process owner.
    AUTH_HEADER="Authorization: Basic $(printf 'x-access-token:%s' "$(tr -d '\r\n' < .token)" | base64 -w0)"
    GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=http.extraheader GIT_CONFIG_VALUE_0="$AUTH_HEADER" \
      git push "https://${PUSH_TARGET}" --follow-tags
  else
    git push --follow-tags
  fi
  # Restore upstream tracking if it existed
  if [[ -n "$UPSTREAM" ]]; then
    git branch --set-upstream-to="$UPSTREAM" "$CURRENT_BRANCH" 2>/dev/null || true
  fi
else
  git push --follow-tags
fi

# Map user-friendly flag to npm --access value. npm expects "public" or "restricted"
if [[ "$PUBLISH_ACCESS_FLAG" == "restricted" ]]; then
  NPM_ACCESS_VALUE="restricted"
else
  NPM_ACCESS_VALUE="public"
fi

# A prerelease bump must never publish under the default "latest" dist-tag.
NPM_PUBLISH_TAG_ARGS=()
if [[ "$TAG" == "prerelease" ]]; then
  NPM_PUBLISH_TAG_ARGS=(--tag prerelease)
fi

if message_has_skip_ci "$MESSAGE"; then
  # Use .npmtoken for non-interactive publishing by default.
  # Set NPM_PUBLISH_INTERACTIVE=0 to force token-based publishing and let npm
  # use its interactive auth flow instead. Published from dist/lib
  # (the ng-packagr build output), not the repo root.
  NPM_TOKEN=$(tr -d '\r\n' < .npmtoken) npm publish ./dist/lib --access "$NPM_ACCESS_VALUE" "${NPM_PUBLISH_TAG_ARGS[@]}"
fi
