"""Trace the KIDS' hair (GIRL / BOY) from the approved kids sheet into toon.ts data (hair_girl.ts / hair_boy.ts).
Same method as trace_hair.py (MAIN / SECOND); the girl's hair hangs below the chin, so the silhouette cut is lower and
the grey body is excluded.

usage (repo root): python3 .claude/skills/cartoon-3d-short/templates/cast/trace_kids.py girl|boy [debug.png]
needs: pip install opencv-python-headless scikit-image

What it traces (from the big full-body head at the top right of the sheet):
  fill    the hair's brown area (out to the middle of its outline), one closed polygon
  ink     every black shape of the hair, vectorised exactly: outline, swoop lines, tapered strands, loose strands
All points are in head units: x = (px - cx) / a, y = (py - cy) / b, where (cx, cy, a, b) is an ellipse fitted to the
head outline below the hair. toon.ts maps them onto the character's own head.
"""
import sys, json
import numpy as np, cv2
from PIL import Image
from skimage.morphology import skeletonize

SRC = ".claude/skills/cartoon-3d-short/references/user_refs/kids_and_expressions_ref_2026-11-11.png"
WHO = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] in ("girl", "boy") else "girl"
DBG = [a for a in sys.argv[1:] if a.endswith(".png")]
OUT = f".claude/skills/cartoon-3d-short/templates/kit/cast/hair_{WHO}.ts"
NAME = f"HAIR_{WHO.upper()}"
# x0, y0, x1, y1 of each character's big full-body head on the sheet
BOX = {"girl": (1140, 150, 1315, 312), "boy": (948, 150, 1092, 290)}[WHO]
LOW = {"girl": 1.0, "boy": 0.0}[WHO]   # how far below the chin the hair may hang (head radii)
UP = 4                            # trace on a 4x upscale for smooth outlines

im = Image.open(SRC).convert("RGB").crop(BOX)
im = im.resize((im.width * UP, im.height * UP), Image.LANCZOS)
c = np.asarray(im).astype(int)
r, g, b = c[..., 0], c[..., 1], c[..., 2]
ink = (np.maximum(np.maximum(r, g), b) < 70) & ((r - b) < 30)          # near-neutral black, not dark-brown shading
brown = (r > 55) & (r < 200) & (g < 125) & (r - b > 35) & ~ink
skin = (r > 215) & (g > 160) & (g < 225) & (b > 120) & (b < 200)

def biggest(mask):
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8), 8)
    if n < 2: return mask
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return lab == k

# ---- face: the skin blob with its holes (eyes, brows, mouth) filled ----
skin = biggest(skin)
face = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9 * UP, 9 * UP), np.uint8))
cnts, _ = cv2.findContours(face, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
fc = max(cnts, key=cv2.contourArea)
face = np.zeros_like(face); cv2.drawContours(face, [fc], -1, 1, -1); face = face.astype(bool)
INKW = 2.6 * UP                     # half the sheet's outline width (~5 px)

# ---- silhouette of head + hair (not white background), filled, cut off below the chin ----
grey = (np.abs(r - g) < 14) & (np.abs(g - b) < 14) & (r > 150)
fg = ((np.minimum(np.minimum(r, g), b) < 215) & ~grey) | ink
fy0, fy1 = np.nonzero(face)[0].min(), np.nonzero(face)[0].max()
fg[int(fy1 + INKW * 2 + LOW * (np.ptp(np.nonzero(face.any(0))[0]) / 2)):, :] = False
fg = biggest(fg)
cnts, _ = cv2.findContours(fg.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
sil = np.zeros(fg.shape, np.uint8); cv2.drawContours(sil, [max(cnts, key=cv2.contourArea)], -1, 1, -1); sil = sil.astype(bool)

# ---- head circle: least-squares fit to the face edge where no hair touches it (the lower arc) ----
facering = cv2.dilate(face.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(5.5 * INKW), int(5.5 * INKW)))).astype(bool)
brown_solid = cv2.morphologyEx(brown.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3 * UP, 3 * UP), np.uint8))   # no anti-aliased skin fringe
hairish = biggest(cv2.morphologyEx(brown_solid, cv2.MORPH_CLOSE, np.ones((6 * UP, 6 * UP), np.uint8)).astype(bool))
hair_near = cv2.dilate(hairish.astype(np.uint8), np.ones((8 * UP, 8 * UP), np.uint8)).astype(bool)
# head frame: centre x and half-width A from the face at its widest (+ half the outline ink), the head treated as round
# (B = A) and sitting on the face's lowest point. toon.ts maps x by its head's a and y by its head's b.
fx_ = np.nonzero(face.any(0))[0]; fy_ = np.nonzero(face.any(1))[0]
A = (fx_[-1] - fx_[0]) / 2 + INKW; B = A; cx = (fx_[-1] + fx_[0]) / 2; cy = fy_[-1] + INKW - B; R = A

# ---- hair = silhouette minus the face and its rim ----
hair_all = sil & ~cv2.dilate(face.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(2 * INKW), int(2 * INKW)))).astype(bool)
hair_all = biggest(cv2.morphologyEx(hair_all.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool))
k = int(2.6 * INKW)   # removes the thin ink-only loose strands, keeps the pointed lock tips
hair = cv2.morphologyEx(hair_all.astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))).astype(bool)
hair = biggest(hair)
loose = hair_all & ~cv2.dilate(hair.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
loose &= (np.hypot(xx - cx, yy - cy) > R + 2 * INKW) & (yy < cy + LOW * R)      # outside the head rim, upper half only
# the polygon follows the CENTRE of the outline ink: erode by half an ink width; the face side stays on the head rim
hair_c = cv2.erode(hair.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(INKW), int(INKW))))
cnts, _ = cv2.findContours(hair_c, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
cont = max(cnts, key=cv2.contourArea)
cont = cv2.approxPolyDP(cont, 0.5 * UP, True)[:, 0, :].astype(float)
if cv2.contourArea(cont.astype(np.float32), oriented=True) < 0: cont = cont[::-1]

# ---- strands: ink lines inside the hair mass (not its outer rim) + the loose strands outside it ----
inner = cv2.erode(hair.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(4.2 * INKW), int(4.2 * INKW)))).astype(bool)
strand_px = (ink & inner) | (loose & ink)
sk = skeletonize(strand_px)

def nbcount(m):
    k = np.ones((3, 3), np.uint8); k[1, 1] = 0
    return cv2.filter2D(m.astype(np.uint8), -1, k, borderType=cv2.BORDER_CONSTANT)

def prune(sk, n):
    """remove side spurs shorter than n px, keep the main lines' full length"""
    orig = sk.copy(); cur = sk.copy()
    for _ in range(n): cur &= ~((nbcount(cur) == 1) & cur)
    for _ in range(n):
        ends = (nbcount(cur) == 1) & cur
        grow = cv2.dilate(ends.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & orig & ~cur
        if not grow.any(): break
        cur |= grow
    return cur
sk = prune(sk, 7 * UP)
loose_mask = loose

def trace(sk):
    """walk the skeleton into polylines (endpoints first, then leftover loops)"""
    sk = sk.copy(); H, W = sk.shape; paths = []
    nb = lambda y, x: [(y + dy, x + dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1)
                       if (dy or dx) and 0 <= y + dy < H and 0 <= x + dx < W and sk[y + dy, x + dx]]
    def walk(y, x):
        p = [(x, y)]; sk[y, x] = False
        while True:
            n = nb(y, x)
            if not n: return p
            y, x = n[0]; sk[y, x] = False; p.append((x, y))
    while True:
        ys, xs = np.nonzero(sk)
        if len(ys) == 0: break
        ends = [(y, x) for y, x in zip(ys, xs) if len(nb(y, x)) == 1]
        y, x = ends[0] if ends else (ys[0], xs[0])
        p = walk(y, x)
        if len(p) >= 9 * UP: paths.append(np.array(p, float))   # drop skeleton crumbs
    return paths

def chaikin(p, it=2, closed=False):
    for _ in range(it):
        q = np.r_[p, p[:1]] if closed else p
        a, b = q[:-1], q[1:]
        mid = np.empty((2 * len(a), 2)); mid[0::2] = 0.75 * a + 0.25 * b; mid[1::2] = 0.25 * a + 0.75 * b
        p = mid if closed else np.r_[p[:1], mid, p[-1:]]
    return p

dist = cv2.distanceTransform(hair.astype(np.uint8), cv2.DIST_L2, 5)     # distance to the hair's outer edge
paths = []
for p in trace(sk):
    if np.hypot(*(p[-1] - p[0])) < 7 * UP: continue                       # crumbs and tiny loops
    d = dist[p[:, 1].astype(int), p[:, 0].astype(int)]
    if (d > 0).mean() > 0.7 and np.median(d) < 2.6 * INKW: continue       # inner edge of the thick outline, not a strand
    q = cv2.approxPolyDP(p.astype(np.float32).reshape(-1, 1, 2), 0.8 * UP, False)[:, 0, :].astype(float)
    paths.append(chaikin(q))
cont = chaikin(cont, 2, True)

# ---- ink layer, vectorised exactly: every black shape of the hair (outline, swoop lines, tapered strands, loose
# strands) as filled polygons (rings; drawn with the even-odd rule so holes stay open) ----
zone = cv2.dilate(hair.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(3.2 * INKW), int(3.2 * INKW)))).astype(bool)
zone |= cv2.dilate(loose.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
inkm = ink & zone & ~face & (yy < cy + (0.25 + 1.1 * LOW) * R)
inkm &= ~((np.hypot(xx - cx, yy - cy) > R - 1.6 * INKW) & ~cv2.dilate(hair.astype(np.uint8), np.ones((int(1.2 * INKW),) * 2, np.uint8)).astype(bool) & ~loose)  # not the bare head rim
inkm = cv2.morphologyEx(inkm.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(inkm, 8)
keep = np.zeros_like(inkm)
for k_ in range(1, n):
    if st[k_, cv2.CC_STAT_AREA] >= 40 * UP: keep[lab == k_] = 1
rings_px, _ = cv2.findContours(keep, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
rings = []
for rg in rings_px:
    if cv2.contourArea(rg) < 6 * UP * UP: continue
    q = cv2.approxPolyDP(rg, 0.45 * UP, True)[:, 0, :].astype(float)
    if len(q) >= 3: rings.append(chaikin(q, 1, True))

N = lambda p: [[round(float((x - cx) / A), 4), round(float((y - cy) / B), 4)] for x, y in p]
data = {"fill": N(cont), "ink": [N(p) for p in rings], "inkW": round(float(2 * INKW / A), 4)}
with open(OUT, "w") as f:
    f.write("// GENERATED by trace_kids.py from references/user_refs/kids_and_expressions_ref_2026-11-11.png (do not hand-edit).\n")
    f.write(f"// The {WHO} character's hair, traced: points in head units (x / a, y / b from the head centre).\n")
    f.write(f"export const {NAME}: {{ fill: [number, number][]; ink: [number, number][][]; inkW: number }} = ")
    f.write(json.dumps(data, separators=(",", ":")) + ";\n")
print("head", round(cx), round(cy), round(A), round(B), "fill pts", len(cont), "ink rings", len(rings))

if DBG:                                                 # debug overlay
    dbg = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR).copy()
    cv2.circle(dbg, (int(cx), int(cy)), int(R), (255, 0, 0), 2)
    cv2.polylines(dbg, [cont.astype(np.int32)], True, (0, 255, 0), 3)
    for p in rings: cv2.polylines(dbg, [p.astype(np.int32)], True, (0, 0, 255), 2)
    cv2.imwrite(DBG[0], dbg)
