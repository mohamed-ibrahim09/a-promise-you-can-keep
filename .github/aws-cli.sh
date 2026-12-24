#!/usr/bin/env bash
# The amplifygen3 commands arrived in AWS CLI 2.43.0. Installs a newer CLI only if the runner's is older.
set -euo pipefail
have=$(aws --version | sed -E 's#aws-cli/([0-9.]+).*#\1#')
if [ "$(printf '%s\n2.43.0\n' "$have" | sort -V | head -1)" != 2.43.0 ]; then
  cd "$(mktemp -d)"
  curl -fsSo awscli.zip https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip
  unzip -q awscli.zip
  sudo ./aws/install --update
fi
aws --version
