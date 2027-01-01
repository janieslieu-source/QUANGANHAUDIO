import re, sys
s = open(sys.argv[1], encoding="utf-8").read()
sc = re.findall(r"<script>(.*?)</script>", s, re.S)
open(sys.argv[2], "w", encoding="utf-8").write(max(sc, key=len))
print("OK – đã tách", len(max(sc, key=len)), "ký tự")
