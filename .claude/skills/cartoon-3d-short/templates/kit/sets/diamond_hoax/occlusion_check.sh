#!/bin/bash
# CLAUDE.md NOTHING CUTS INTO A CHARACTER: bash scripts/occlusion_check.sh [step=0.5] [jobs=4] -> qc/occlusion.txt (FAIL lines first)
# per visible character: % of body / head visible in the real scene vs drawn alone, and whether it touches the frame edge
S=${1:-0.5}; J=${2:-4}; mkdir -p qc/tmp/occ; T=$(python3 -c "print(','.join(f'{i*$S:.2f}' for i in range(int(36.0/$S)+1)))")
IFS=',' read -ra A <<< "$T"; for ((j=0;j<J;j++)); do L=""; for ((i=j;i<${#A[@]};i+=J)); do L="$L${L:+,}${A[$i]}"; done
  PROPS='{"occl":1}' node scripts/stills.mjs qc/tmp/occ/ "$L" 0.25 2>/dev/null | grep '^OCCL' > qc/tmp/occ/log$j.txt & done; wait
cat qc/tmp/occ/log*.txt | sort -u | python3 -c "
import sys,re
rows=[l.strip() for l in sys.stdin if l.strip()]
out=[]
for l in rows:
  m=re.match(r'OCCL t=([\d.]+) (\S+) body=([\d.]+) head=([\d.]+) edge=(\S)',l); t,n,b,h,e=float(m[1]),m[2],float(m[3]),float(m[4]),m[5]
  bad=(h<98 or b<90 or (e=='Y' and t>=1.4)); out.append((not bad,t,('FAIL ' if bad else 'ok   ')+l[5:]))
out.sort(); print('\n'.join(o[2] for o in out))" > qc/occlusion.txt
grep -c FAIL qc/occlusion.txt; grep FAIL qc/occlusion.txt | head -60
