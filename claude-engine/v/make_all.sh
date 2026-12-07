#!/bin/sh
# Reconstruit TOUTES les pages à partir de s.html. Lancer depuis v/ :  sh make_all.sh
set -e
cp s.html s2.html
sed -i 's/const X=document/let X=document/' s2.html
cat fx.js >> s2.html
python3 m.py   # s2 -> s3
python3 m2.py  # s3 -> s4
python3 m3.py  # s4 -> s5
python3 m4.py  # s5 -> s6
python3 m4b.py # s6: téléphone dans la main
python3 m5.py  # s6 -> s7
python3 make_s8.py  # s7 -> s8_old -> s8
python3 build.py    # s8 + sc.js  -> p2.html  (fin scène 1)
python3 build3.py   # p2 + sc3.js -> p3.html  (scène 2)
python3 build4.py   # p3 + sc4.js -> p4.html  (scène 3 v1)
python3 build5.py   # p3 + sc5.js -> p5.html  (scène 3 v2 + tête rouge)
echo "OK : p2, p3, p4, p5 reconstruites"
