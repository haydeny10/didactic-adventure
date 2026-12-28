python3 build.py && cat $(cat ld.txt) > /tmp/hw.js; node --check /tmp/hw.js 2>&1 | head -5; grep -oP "(^|[;}] ?)(async )?function \K\w+" /tmp/hw.js | sort | uniq -d
