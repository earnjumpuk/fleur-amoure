# สร้าง order.html (หน้าสั่งทำอย่างเดียว) จาก index.html — รันใหม่ทุกครั้งที่แก้ index.html
import re,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
s=(root/'index.html').read_text(encoding='utf-8')
def sub(pat,rep,flags=re.S,cnt=1):
    global s
    s,n=re.subn(pat,rep,s,flags=flags)
    assert n>=1,pat
s=s.replace('<title>Fleur Amoure Bangkok | ดอกไม้ประดิษฐ์</title>','<title>สั่งทำช่อ Glitter | Fleur Amoure Bangkok</title>')
sub(r'\s*<nav id="nav">.*?</nav>','')
sub(r'<a class="logo" href="#home" data-go="home"','<a class="logo" href="order.html"')
for v in ('home','glitter','flowerbox','money'):
    sub(r'\s*<section id="%s" data-view[^>]*>.*?</section>'%v,'')
sub(r"document\.getElementById\('readyBtn'\)\.addEventListener\('click',e=>\{.*?\n\}\);",'')
s=s.replace("addEventListener('hashchange',()=>show(location.hash.slice(1)));","addEventListener('hashchange',()=>show('custom'));")
s=s.replace("show(location.hash.slice(1)||'home');","show('custom');")
(root/'order.html').write_text(s,encoding='utf-8')
print('order.html',len(s))
