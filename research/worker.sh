#!/usr/bin/env bash
set -Eeuo pipefail
number=${1:?Agent number required}
[[ $number =~ ^([1-9]|1[0-2])$ ]]
: "${MATHUMO_REPO_TOKEN:?Provide a repo-scoped contents write token}"
export GITHUB_REPOSITORY=Mathumo007/mathumo
export GITHUB_SHA=${VERCEL_GIT_COMMIT_SHA:?Set the deployed research source commit}
export JOURNAL=/tmp/mathumo-journal
agent=$(printf 'agent-%02d' "$number")
umask 077
cat > /tmp/mathumo-askpass <<'EOF'
#!/bin/sh
case "$1" in *Username*) echo x-access-token;; *) printf '%s\n' "$MATH_REPO_TOKEN";; esac
EOF
chmod 700 /tmp/mathumo-askpass
export GIT_ASKPASS=/tmp/mathumo-askpass GIT_TERMINAL_PROMPT=0
git clone --single-branch --depth 1 --branch research-data "https://github.com/$GITHUB_REPOSITORY.git" "$JOURNAL"
spec=$(jq -c ".[$((number-1))]" models.json)
url=$(jq -r '"https://huggingface.co/"+.repo+"/resolve/"+.revision+"/"+.file' <<< "$spec")
curl --retry 3 -fsSL "$url" -o /tmp/model.gguf
printf '%s  /tmp/model.gguf\n' "$(jq -r .sha256 <<< "$spec")" | sha256sum -c
/opt/llama/llama-server -m /tmp/model.gguf --host 127.0.0.1 --port 8889 -c 2048 -t 2 &
model_pid=$!
trap 'kill "$model_pid" 2>/dev/null || true' EXIT
for i in {1..100}; do
  if curl -fsS http://127.0.0.1:8889/health >/dev/null 2>&1; then break; fi
  kill -0 "$model_pid"
  sleep 1
done
curl -fsS http://127.0.0.1:8889/health >/dev/null
while true; do
  git -C "$JOURNAL" pull --rebase origin research-data
  if [[ $(jq -r .state "$JOURNAL/$agent/report.json") == 'Research range complete' ]]; then
    sleep 60
    continue
  fi
  export MATHUMO_SESSION_ID="$(date +%s%N)-1"
  python run_agent.py "$number" prepare
  if ! xvfb-run -a -s '-screen 0 1000x600x24 -ac -nolisten tcp' python run_agent.py "$number" continuous; then
    python run_agent.py "$number" fail
    exit 1
  fi
done
