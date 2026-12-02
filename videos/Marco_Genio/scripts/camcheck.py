# camera framing checker: where each diner's head lands on the 9:16 frame (NDC -1..1), how far, how big
import numpy as np, math, sys
HY=1.16; R=0.98
def seat(deg): a=math.radians(deg); return np.array([math.sin(a)*R,HY,math.cos(a)*R])
HEADS={"marco":seat(-96),"prof":seat(96),"giulia":seat(-150),"luca":seat(150)}
ASP=720/1280
def proj(pos,look,fov,p):
    f=look-pos; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=p-pos; z=d@f; th=math.tan(math.radians(fov)/2)
    return (d@r)/(z*th*ASP),(d@u)/(z*th),z
def report(name,pos,look,fov):
    pos=np.array(pos,float); look=np.array(look,float); out=[]
    for n,h in HEADS.items():
        x,y,z=proj(pos,look,fov,h); rad=0.2/(z*math.tan(math.radians(fov)/2))  # head radius in NDC-y units
        tag="IN " if abs(x)<1-rad/ASP*0.9 and abs(y)<1-rad and z>0 else ("off" if z<0 or abs(x)>1+rad/ASP else "CUT")
        out.append(f"{n}:{tag} x{x:+.2f} y{y:+.2f} d{z:.1f} r{rad:.2f}")
    print(f"{name:6s} "+" | ".join(out))
if __name__=="__main__":
    import json
    for k in json.load(open(sys.argv[1])): report(k["n"],k["pos"],k["look"],k["fov"])
