#!/bin/bash
# The practice street with your games in it: site/. Run it after every change in games/. Nothing has to be installed for it: the street comes ready made in practice/.
set -e; cd "$(dirname "$0")"; mkdir -p site shots; cp -R practice/. site/; bun tools/games.mjs
