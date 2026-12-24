import sys;sys.path.insert(0,'.')
import prev,mobs_lpc
from lpclib import *
ks=list(mobs_lpc.M)
prev.grid(mobs_lpc.M,ks[:14],'/tmp/v/m1.png',4,1.4);prev.grid(mobs_lpc.M,ks[14:],'/tmp/v/m2.png',4,1.4)
