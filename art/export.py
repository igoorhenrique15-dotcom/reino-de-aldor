import json
import sprites, monsters, small
from sprites import hero, PAL, HERO_COLS, JOB_COLS
from monsters import finalize
out={}
JOBS={'espadachim':['cavaleiro','paladino'],'mago':['feiticeiro','arcanista'],'arqueiro':['cacador','patrulheiro'],'novico':['sacerdote','monge']}
import heroes2
pass  # heroes now come from the CC0 atlas (rbsdata.js)
import bosses2
for name,(frames,cols) in list(monsters.M.items())+list(small.S.items())+list(bosses2.B.items()):
    out[name]={'p':cols,'f':['|'.join(''.join(r) for r in finalize(fr)) for fr in frames]}
js='const PPAL='+json.dumps(PAL,separators=(',',':'))+';\nconst SPRD='+json.dumps(out,separators=(',',':'))+';\n'
open('../src/spritedata.js','w').write(js)
print(len(js),'bytes',len(out),'sprites')
