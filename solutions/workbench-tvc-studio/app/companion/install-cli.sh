#!/bin/sh
set -eu
[ "$(uname -s)/$(uname -m)" = Linux/x86_64 ] || { echo 'Linux x86-64 required' >&2; exit 1; }
dir=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
tmp=$(mktemp "$dir/.dreamina.XXXXXX")
trap 'rm -f -- "$tmp"' EXIT
curl --fail --location --proto '=https' --proto-redir '=https' --silent --show-error --output "$tmp" 'https://lf3-static.bytednsdoc.com/obj/eden-cn/psj_hupthlyk/ljhwZthlaukjlkulzlp/dreamina_cli_beta/dreamina_cli_linux_amd64'
printf '%s  %s\n' 'd831fd5f6820ddbd8afcc39afaf0194cd63b17f780057dcc6c486bc7e152d7b6' "$tmp" | sha256sum --check --status
chmod 0755 "$tmp"
mv -- "$tmp" "$dir/dreamina"
echo 'Verified Dreamina CLI is ready.'

