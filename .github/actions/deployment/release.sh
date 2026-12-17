#!/usr/bin/env bash
set -Eeuo pipefail
umask 077

root=${1:?Missing deployment root}
release=${2:?Missing release identifier}
[[ "$root" =~ ^/[a-zA-Z0-9/_-]+$ && "$root" != / ]]
[[ "$release" =~ ^release-[a-f0-9]{40}-[0-9]+-[0-9]+$ ]]
directory="$root/releases/$release"
cd "$directory"
exec 9> "$root/.deploy.lock"
flock -n 9 || { echo 'Another deployment is running.' >&2; exit 1; }
sha256sum --check --status SHA256SUMS
[[ "$(cat image-tag)" == "$release" ]]
[[ "$(cat image-id)" =~ ^sha256:[a-f0-9]{64}$ ]]
if [[ -f image-manifest-id ]]; then
    [[ "$(cat image-manifest-id)" =~ ^sha256:[a-f0-9]{64}$ ]]
fi
test -s public.env
test -s runtime.env
chmod 600 runtime.env

compose() {
    local location=$1
    shift
    IMAGE_TAG="$(cat "$location/image-tag")" \
        docker compose --project-name yazid-production --env-file "$location/runtime.env" --env-file "$location/public.env" \
        -f "$location/docker-compose.production.yml" "$@"
}

image_matches() {
    local actual=$1 location=$2 metadata expected
    for metadata in image-id image-manifest-id image-config-id; do
        [[ -f "$location/$metadata" ]] || continue
        expected=$(cat "$location/$metadata")
        [[ "$expected" =~ ^sha256:[a-f0-9]{64}$ ]] || return 1
        [[ "$actual" != "$expected" ]] || return 0
    done
    return 1
}

healthy() {
    local location=$1 container status
    for ((attempt=0; attempt<60; attempt++)); do
        container=$(compose "$location" ps -q next-front)
        if [[ -n "$container" ]]; then
            status=$(docker inspect --format '{{if .State.Health}}{{.State.Health.Status}}{{else}}missing{{end}}' "$container")
            if [[ "$status" == healthy ]]; then
                image_matches "$(docker inspect --format '{{.Image}}' "$container")" "$location" || return 1
                curl --fail --silent --show-error --max-time 10 http://127.0.0.1:3002/api/health > /dev/null || return 1
                curl --fail --silent --show-error --max-time 20 -H 'Host: yazid-ichemrahen.com' -H 'X-Forwarded-Host: yazid-ichemrahen.com' -H 'X-Forwarded-Proto: https' http://127.0.0.1:3002/fr-fr > /dev/null || return 1
                return 0
            fi
            [[ "$status" != unhealthy && "$status" != missing ]] || return 1
        fi
        sleep 2
    done
    return 1
}

previous=''
started=0
rollback() {
    local result=$?
    trap - ERR
    set +e
    if ((started)); then
        if [[ -n "$previous" ]]; then
            echo 'Deployment failed; restoring previous image and configuration.' >&2
            if compose "$previous" up -d --no-build --pull never next-front && healthy "$previous"; then
                echo 'Previous release restored.' >&2
            else
                echo 'Rollback failed; manual intervention required. ' >&2
            fi
        else
            echo 'First deployment failed; stopping the service and preserving release metadata.' >&2
            compose "$directory" stop next-front
        fi
    fi
    exit "$result"
}
trap rollback ERR

compose "$directory" config --quiet
if [[ -L "$root/current" ]]; then
    previous=$(readlink -f "$root/current")
    [[ "$previous" == "$root/releases/"* && "$previous" != "$directory" ]]
    compose "$previous" config --quiet
    docker image inspect "yazid-front:$(cat "$previous/image-tag")" > /dev/null

else
    # Never silently adopt an existing installation without its rollback metadata.
    [[ -z "$(docker ps -aq --filter label=com.docker.compose.project=yazid-production --filter label=com.docker.compose.service=next-front)" ]]

fi

docker load --input image.tar.gz > /dev/null
image_matches "$(docker image inspect --format '{{.Id}}' "yazid-front:$release")" "$directory" || {
    echo 'Loaded image identity does not match the verified release.' >&2
    false
}
started=1
compose "$directory" up -d --no-build --pull never next-front
healthy "$directory"
ln -s "releases/$release" "$root/current.new"
mv -Tf "$root/current.new" "$root/current"
trap - ERR
echo "Production release $release deployed successfully."
