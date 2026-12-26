python3 build.py; timeout 115 node shot.js "$(python3 -c "import json;print(json.dumps([open('econ.js').read()]))")" | tr '|' '\n'
