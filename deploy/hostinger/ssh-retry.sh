#!/usr/bin/env bash

# Only wrap repeatable preparation/uploads, never the remote deployment command.
retry_ssh_transfer() {
    local label=$1
    shift
    local attempt status delay
    for attempt in 1 2 3 4; do
        if "$@"; then
            return 0
        else
            status=$?
        fi
        if (( status != 255 || attempt == 4 )); then
            echo "::error::$label failed with exit $status (attempt $attempt/4)." >&2
            return "$status"
        fi
        delay=$((attempt * 10))
        echo "::warning::$label lost its SSH connection (exit 255). Retrying in ${delay}s (attempt $attempt/4)." >&2
        sleep "$delay"
    done
}
