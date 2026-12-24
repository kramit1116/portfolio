# Draws the still pictures of the shelf and the models (public/shelf-*.webp, public/toys). Run it when toys.ts or work.json changes:
#   cp scripts/toysheet.astro src/pages/ && npx astro dev --port 5110 &
#   bash scripts/pictures.sh
systemd-run --user --scope -q -p CPUQuota=200% timeout 100 chromium --headless=new --no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --force-device-scale-factor=1 --virtual-time-budget=20000 --window-size=1600,1400 --dump-dom "http://localhost:5110/toysheet?still" 2>/dev/null > /tmp/toysheet.html
python3 - <<'P'
import re,json,base64,html,os
t=open('/tmp/toysheet.html').read(); m=re.search(r'<pre id="out">(.*?)</pre>',t,re.S); d=json.loads(html.unescape(m.group(1)))
os.makedirs('public/toys',exist_ok=True)
for k,v in d.items():
    b=base64.b64decode(v.split(',')[1]); p=f'public/{k}.webp' if k.startswith('shelf') else f'public/toys/{k}.webp'; open(p,'wb').write(b)
print(len(d),'pictures; shelf',os.path.getsize('public/shelf-light.webp')//1024,'KB; toys',sum(os.path.getsize('public/toys/'+f) for f in os.listdir('public/toys'))//1024,'KB')
P
