# builds and checks the joined code for slips
python3 build.py && python3 -c "
h=open('Million_Mile_Railway.html').read();i=h.rindex('<script>')+8;open('/tmp/all.js','w').write(h[i:h.rindex('</script>')])" && node --check /tmp/all.js 2>&1 | cut -c1-300 | head -8
