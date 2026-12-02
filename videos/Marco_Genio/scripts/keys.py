# camera keys designed here (checked with camcheck), emitted as TS for src/story.ts
import math, numpy as np, json, sys
sys.path.insert(0,"scripts"); from camcheck import HEADS, report
def on(sub, az, dist, dy=0.12, fov=40, ldy=-0.08, lx=0.0, lz=0.0):
    P = HEADS[sub] if isinstance(sub,str) else np.array(sub,float)
    a=math.radians(az); pos=P+np.array([math.sin(a)*dist,dy,math.cos(a)*dist]); look=P+np.array([lx,ldy,lz]); return pos,look,fov
def mid(*n): return sum(HEADS[x] for x in n)/len(n)
MG = mid("marco","giulia")
F0 = (np.array([-0.7, 1.6, 2.1]), MG + np.array([-0.1, 0.1, 0.0]), 42)
STARE = (np.array([0.8, 2.2, 2.0]), mid("luca","prof") + np.array([0, 0.05, 0]), 40)
GUESTS = (np.array([1.0, 1.9, 3.4]), mid("giulia","luca","prof") + np.array([0, 0.05, 0]), 46)
SILENT = (np.array([-1.0, 1.9, 3.4]), mid("marco","giulia","luca") + np.array([0, 0.05, 0]), 46)
LP = (np.array([-0.2, 1.9, -1.6]), mid("luca","prof") + np.array([0, -0.02, 0]), 40)
GL = (np.array([0.0, 1.9, 2.8]), mid("giulia","luca") + np.array([0, 0.05, 0]), 40)
MGL = (np.array([-0.8, 2.2, 2.0]), MG + np.array([0, 0.05, 0]), 40)
def shift(k, dx=0, dy=0, dz=0, fov=None): p,l,f=k; return (p+np.array([dx,dy,dz]), l, fov or f)
KEYS = [
 (0.0, "F0", F0),
 (2.3, "inMarc", on("marco", 22, 1.6, 0.12, 40, 0.1)),
 (4.4, "marcB", on("marco", 30, 1.7, 0.2, 40, 0.14)),
 (7.2, "guests", GUESTS),
 (9.6, "econ", on("giulia", 12, 2.0, 0.1, 40, 0.14)),
 (10.9, "philo", on("luca", -14, 2.0, 0.1, 40, 0.14)),
 (12.0, "polit", on("prof", -30, 2.0, 0.12, 40, 0.14)),
 (13.6, "atom", shift(GUESTS, 0.0, 0.35, 0.0)),
 (15.1, "lost", on("marco", 30, 1.8, 0.12, 40, 0.12)),
 (18.0, "nod", on("marco", 42, 1.7, 0.18, 38, 0.14)),
 (20.6, "giuTurn", on("giulia", 6, 2.05, 0.14, 40, 0.06)),
 (24.2, "giuAsk", on("giulia", -4, 1.8, 0.12, 38, 0.14)),
 (26.6, "swing", MGL),
 (28.6, "sicuro", on("marco", 28, 1.8, 0.12, 40, 0.04)),
 (31.6, "update", on("marco", 36, 1.75, 0.16, 38, 0.16)),
 (33.8, "stare", STARE),
 (36.9, "profIn", on("prof", -34, 1.75, 0.1, 38, 0.06)),
 (40.2, "profAsk", on("prof", -58, 2.0, 0.14, 38, 0.06)),
 (42.6, "water", on("marco", 34, 1.85, 0.0, 42, -0.12)),
 (44.8, "glasses", on("marco", 24, 1.65, 0.1, 38, 0.04)),
 (48.0, "prefer", on("marco", 44, 1.95, 0.2, 40, 0.0)),
 (50.5, "react", GL),
 (52.9, "silence", SILENT),
 (55.4, "pSmile", on("prof", -32, 1.8, 0.1, 38, 0.06)),
 (58.9, "pAsk", on("prof", -46, 1.85, 0.14, 38, 0.06)),
 (60.8, "mSmile", on("marco", 30, 1.8, 0.1, 40, 0.04)),
 (62.4, "disocc", on("marco", 22, 1.65, 0.12, 38, 0.06)),
 (64.8, "laugh", shift(GUESTS, 0.0, 0.3, -0.2)),
 (67.0, "orbit", MGL),
 (69.8, "genio", on("marco", 34, 1.95, 0.22, 42, 0.22)),
 (72.579, "F0", F0),
]
if __name__ == "__main__":
    for t,n,(p,l,f) in KEYS: report(f"{t:5.1f}{n}"[:12].ljust(12), p, l, f)
    if len(sys.argv)>1:
        lines=[f"  K({t}, [{p[0]:.3f}, {p[1]:.3f}, {p[2]:.3f}], [{l[0]:.3f}, {l[1]:.3f}, {l[2]:.3f}], {f}),   // {n}" for t,n,(p,l,f) in KEYS]
        open(sys.argv[1],"w").write("\n".join(lines)+"\n")
