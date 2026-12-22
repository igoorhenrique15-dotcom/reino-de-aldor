import re,sys
src='src/'
head=open(src+'head.html').read()
import base64
def ff(fam,w,f):return "@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"%(fam,w,base64.b64encode(open('fonts/'+f,'rb').read()).decode())
head=head.replace('<!--FONTS-->','<style>'+ff('Lilita One',400,'lilita-one-latin-400-normal.woff2')+ff('Nunito','100 1000','nunito-latin-800-normal.woff2')+'</style>')
js=''.join(open(src+f).read()+'\n' for f in ['core.js','spritedata.js','rbsdata.js','gfx.js','ui.js'])
html=head+'\n<script>\n{\n'+js+'}\n</script>\n</body>\n</html>\n'
open('index.html','w').write(html)
open('/tmp/g.js','w').write('{\n'+js+'}\n')
dbg=html.replace("resize();showMenu();","resize();showMenu();window.__dbg={get G(){return G},newRun,update,spawnBoss,genItem,save,showMenu,showForge,showEquip,showAlbum,showPets,persist,endRun,processQueue,icon,render};")
open('/tmp/test.html','w').write(dbg)
print(len(html),'bytes')
