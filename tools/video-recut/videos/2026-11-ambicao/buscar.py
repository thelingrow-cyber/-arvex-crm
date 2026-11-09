import json, sys, urllib.request, urllib.parse
UA = {"User-Agent": "ARVEX-video/1.0 (thelingrow@gmail.com)"}
def busca(q, n=6):
    p = {"action": "query", "format": "json", "generator": "search", "gsrsearch": f"filetype:bitmap {q}", "gsrnamespace": 6,
         "gsrlimit": n, "prop": "imageinfo", "iiprop": "url|extmetadata|size", "iiurlwidth": 1200}
    r = json.load(urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p), headers=UA)))
    out = []
    for pg in sorted(r.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 0)):
        ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
        out.append((pg["title"], ii["thumburl"], m.get("LicenseShortName", {}).get("value", "?"), m.get("Artist", {}).get("value", "?")[:60]))
    return out
for q in sys.argv[1:]:
    print("##", q)
    for t in busca(q): print("  ", t[0], "|", t[2], "|", t[1])
