# สร้าง order.html (หน้าลูกค้า: เริ่มที่หน้า ช่อ Glitter -> ตัวอย่างงาน / สั่งทำ) จาก index.html
# รันใหม่ทุกครั้งที่แก้ index.html:  python3 tools/make_order.py
import re,pathlib
root=pathlib.Path(__file__).resolve().parent.parent
s=(root/'index.html').read_text(encoding='utf-8')
def sub(pat,rep,flags=re.S):
    global s
    s,n=re.subn(pat,rep,s,flags=flags)
    assert n>=1,pat
s=s.replace('<title>Fleur Amoure Bangkok | ดอกไม้ประดิษฐ์</title>','<title>ช่อ Glitter | Fleur Amoure Bangkok</title>')
# ไม่มีเมนูไปหน้าที่ยังพัฒนา
sub(r'\s*<nav id="nav">.*?</nav>','')
sub(r'<a class="logo" href="#home" data-go="home"','<a class="logo" href="#glitter" data-go="glitter"')
for v in ('home','flowerbox','money'):
    sub(r'\s*<section id="%s" data-view[^>]*>.*?</section>'%v,'')
sub(r"document\.getElementById\('readyBtn'\)\.addEventListener\('click',e=>\{.*?\n\}\);",'')
# ช่อง "ตัวอย่างงาน" กดไปหน้าแคตตาล็อก
sub(r'<figure>\s*<div class="ph" data-img="glitter-sample.jpg">.*?</div>\s*<figcaption>ตัวอย่างงาน</figcaption>\s*</figure>',
    '<figure>\n        <a href="#catalog" data-go="catalog">\n          <div class="ph" data-img="glitter-sample.jpg"></div>\n          <figcaption>ตัวอย่างงาน</figcaption>\n        </a>\n      </figure>')
s=s.replace('<div class="ph" data-img="glitter-custom.jpg">ใส่รูป<br>assets/glitter-custom.jpg</div>','<div class="ph" data-img="glitter-custom.jpg"></div>')
catalog='''  <section id="catalog" data-view class="hidden">
    <h1>ตัวอย่างงาน</h1>
    <p class="lead">ดูตัวอย่างงานพร้อมแบบและราคาของร้านได้เลยค่ะ ถ้าชอบแบบไหน สั่งทำหรือสอบถามทาง LINE ได้ทันที</p>
    <div class="catbtns">
      <a class="btn" href="https://www.canva.com/design/DAHQHbwIiG8/zoQn53lrjb_7JXZ6VVx9mg/view" target="_blank" rel="noopener">ตัวอย่างงานและราคาแต่ละแบบ</a>
      <a class="btn" href="https://www.instagram.com/flo.ralbe/" target="_blank" rel="noopener">ดูตัวอย่างงานที่ IG</a>
      <a class="btn" href="https://www.tiktok.com/@floral.be" target="_blank" rel="noopener">ดูตัวอย่างงานที่ TikTok</a>
      <a class="btn" href="https://line.me/R/ti/p/@097agqml" target="_blank" rel="noopener">สอบถามทาง LINE</a>
      <a class="btn" href="#custom" data-go="custom">สั่งทำ (Custom)</a>
    </div>
    <p class="center" style="margin-top:16px"><a href="#glitter" data-go="glitter" style="font-size:13px">&larr; กลับ</a></p>
  </section>

'''
i=s.index('  <section id="custom" data-view')
s=s[:i]+catalog+s[i:]
s=s.replace('</style>','  .catbtns{display:flex;flex-direction:column;gap:12px;max-width:220px;margin:22px auto 0}\n  .catbtns .btn{display:block;width:100%;padding:13px 10px;border-radius:999px}\n</style>',1)
s=s.replace("if(!views.some(v=>v.id===id)) id='home';","if(!views.some(v=>v.id===id)) id='glitter';")
s=s.replace("show(location.hash.slice(1)||'home');","show(location.hash.slice(1)||'glitter');")
(root/'order.html').write_text(s,encoding='utf-8')
print('order.html',len(s))
