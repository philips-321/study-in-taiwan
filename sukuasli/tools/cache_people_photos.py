import concurrent.futures as cf
import hashlib, io, json, pathlib, re, time, unicodedata
from urllib.parse import unquote, urlparse, quote
from datetime import datetime, timezone
import requests
from bs4 import BeautifulSoup
from PIL import Image, ImageOps

root=pathlib.Path("sukuasli")
page=root/"index.html"
assets=root/"images"/"people"
assets.mkdir(parents=True,exist_ok=True)
soup=BeautifulSoup(page.read_text(encoding="utf-8"),"html.parser")
cards=soup.select(".person-card, .directory-card")
UA="StudyInTaiwanPhotoCollector/1.0 (https://study-in-taiwan.com/sukuasli/; educational photo attribution)"
def get(url,params=None,timeout=20):
    for attempt in range(2):
        try:
            r=requests.get(url,params=params,headers={"User-Agent":UA,"Accept":"application/json,image/*,*/*;q=0.8"},timeout=timeout)
            if r.status_code in (429,503) and attempt==0:
                time.sleep(min(8,int(r.headers.get("Retry-After","3")) if r.headers.get("Retry-After","3").isdigit() else 3))
                continue
            r.raise_for_status()
            return r
        except requests.RequestException:
            if attempt: raise
            time.sleep(1)
    raise RuntimeError("HTTP retry exhausted")
def api(host,params):
    return get("https://"+host+"/w/api.php",{"format":"json","formatversion":2,**params}).json()
def chunks(xs,n):
    for i in range(0,len(xs),n): yield xs[i:i+n]
def norm(s):
    return unicodedata.normalize("NFKC",str(s)).replace("_"," ").strip().casefold()
def flat(s):
    return re.sub(r"[\W_]+","",norm(s))
def plain(s):
    return BeautifulSoup(str(s or ""),"html.parser").get_text(" ",strip=True)
def value(i,k):
    return plain(i.get("extmetadata",{}).get(k,{}).get("value",""))
def file_from_url(url):
    if "Special:FilePath/" in url: return unquote(url.split("Special:FilePath/",1)[1].split("?")[0]).replace("_"," ")
    if "/wiki/File:" in url: return unquote(url.split("/wiki/File:",1)[1].split("?")[0]).replace("_"," ")
    return ""
def fn(x):
    return norm(x.removeprefix("File:"))
def title_key(x):
    return norm(x)
# Preserve existing verified local assets on rerun.
previous={}
manifest_path=assets/"manifest.json"
if manifest_path.exists():
    try: previous={x["key"]:x for x in json.loads(manifest_path.read_text())["profiles"] if x.get("status")=="saved"}
    except (ValueError,KeyError): pass
records=[]
for i,c in enumerate(cards):
    name=c.select_one("h3,h4").get_text(" ",strip=True)
    cn=c.select_one(".person-chinese")
    zh=cn.get_text(" ",strip=True) if cn else c.get("data-wiki",name)
    title=c.get("data-wiki",zh)
    english=name.split(" (")[0].split(" / ")[0]
    category=c.get("data-category","sport" if ("Kuo Hsing" in name or "Yang Yung" in name) else "ent")
    fig=c.find("figure")
    old=fig.find("img") if fig else None
    preferred=c.get("data-file","") or file_from_url(old.get("src","") if old else "")
    key=hashlib.sha256((zh+"|"+name).encode()).hexdigest()[:16]
    records.append({"card":c,"name":name,"zh":zh,"title":title,"en":english,"kind":category,"preferred":preferred,"key":key})
def lookup_pages(host,titles):
    out={}
    titles=list(dict.fromkeys(t for t in titles if t))
    for group in chunks(titles,25):
        try:
            q=api(host,{"action":"query","redirects":1,"prop":"pageprops|pageimages","piprop":"name","pifreeonly":1,"titles":"|".join(group)}).get("query",{})
            redirects={title_key(x["from"]):title_key(x["to"]) for field in ("normalized","redirects","converted") for x in q.get(field,[])}
            pages={title_key(x["title"]):x for x in q.get("pages",[])}
            for title in group:
                k=title_key(title);seen=set()
                while k in redirects and k not in seen:
                    seen.add(k);k=redirects[k]
                p=pages.get(k)
                if p and not p.get("missing") and "disambiguation" not in p.get("pageprops",{}):
                    p["_host"]=host;out[title]=p
        except Exception as e: print("Wikipedia batch failed:",str(e)[:180],flush=True)
    return out
zhpages=lookup_pages("zh.wikipedia.org",[r["title"] for r in records])
enpages=lookup_pages("en.wikipedia.org",[r["en"] for r in records if r["en"]!=r["zh"] and re.search(r"[A-Za-z]",r["en"])])
qids=list(dict.fromkeys(p.get("pageprops",{}).get("wikibase_item") for p in [*zhpages.values(),*enpages.values()] if p.get("pageprops",{}).get("wikibase_item")))
entities={}
for group in chunks(qids,35):
    try:
        response=api("www.wikidata.org",{"action":"wbgetentities","ids":"|".join(group),"props":"labels|aliases|descriptions|claims","languages":"en|zh|zh-hant|zh-tw|zh-hans"})
        entities.update(response.get("entities",{}))
    except Exception as e: print("Wikidata batch failed:",str(e)[:180],flush=True)
def claims(e,p):
    return [x.get("mainsnak",{}).get("datavalue",{}).get("value") for x in e.get("claims",{}).get(p,[]) if x.get("rank")!="deprecated"]
def identity(record,p):
    qid=p.get("pageprops",{}).get("wikibase_item")
    ent=entities.get(qid,{})
    if not ent:return None
    types={v.get("id") for v in claims(ent,"P31") if isinstance(v,dict)}
    # Power Station is a musical duo rather than an individual.
    if "Q5" not in types and record["zh"]!="動力火車":return None
    desc=" ".join(x.get("value","") for x in ent.get("descriptions",{}).values()).casefold()
    name_terms=[record["zh"],record["en"],record["title"].split(" (")[0].split("（")[0]]
    labels=[x.get("value","") for x in ent.get("labels",{}).values()]
    aliases=[x.get("value","") for y in ent.get("aliases",{}).values() for x in y]
    same=any(flat(x)==flat(y) for x in name_terms if x for y in labels+aliases if y)
    if not same:return None
    # Reject homonyms with an unrelated profession.
    match=re.search(r"baseball|basketball|weightlift|boxer|boxing|judoka|judo|athlet|sport|shooter|shooting|luge|棒球|籃球|篮球|舉重|举重|拳擊|拳击|柔道|運動員|运动员|田徑|田径|射擊|射击|雪橇",desc) if record["kind"]=="sport" else re.search(r"singer|musician|actor|actress|artist|entertainer|presenter|songwriter|vocalist|model|band|duo|歌手|演員|演员|藝人|艺人|音樂|音乐|主持|模特|樂團|乐团|樂隊|乐队|組合|组合|作曲|歌唱",desc)
    if not match:return None
    return ent,qid
for r in records:
    r["candidates"]=[];r["identity"]=None
    if r["key"] in previous and (assets/previous[r["key"]]["file"]).is_file():
        r["cached"]=previous[r["key"]];continue
    for p in [zhpages.get(r["title"]),enpages.get(r["en"])]:
        if not p:continue
        matched=identity(r,p)
        if not matched:continue
        ent,qid=matched
        if r["identity"] and r["identity"]!=qid:continue
        r["identity"]=qid
        r["profile"]="https://"+p["_host"]+"/wiki/"+quote(p["title"].replace(" ","_"))
        r["labels"]=[r["zh"],r["en"]]+[x.get("value","") for x in ent.get("labels",{}).values()]+[x.get("value","") for a in ent.get("aliases",{}).values() for x in a]
        r["categories"]=[x for x in claims(ent,"P373") if isinstance(x,str)]
        photos=[x for x in claims(ent,"P18") if isinstance(x,str)]
        if p.get("pageimage"):photos.append(p["pageimage"])
        r["candidates"]+=photos
    # Explicit image from the previous page is preferred if linked to the verified subject or named in its metadata.
    if r["preferred"] and r["identity"]:r["candidates"].insert(0,r["preferred"])
    r["candidates"]=list(dict.fromkeys(r["candidates"]))
# If a verified Wikidata person has no portrait, use their exact Commons category.
# Category fallbacks must be named for the same person, not a relative or an unrelated generic image.
def name_in_text(r,s):
    clean=flat(s)
    return any(len(flat(x))>=3 and flat(x) in clean for x in r.get("labels",[]) if x and flat(x) not in {"tank","show","saya"}) or any(x and len(x)>=2 and re.search(r"[\u3400-\u9fff]",x) and flat(x) in clean for x in r.get("labels",[]))
def category_files(r):
    for category in r.get("categories",[])[:1]:
        try:
            q=api("commons.wikimedia.org",{"action":"query","list":"categorymembers","cmtitle":"Category:"+category,"cmtype":"file","cmlimit":30}).get("query",{})
            names=[x["title"].removeprefix("File:") for x in q.get("categorymembers",[]) if re.search(r"\.(jpg|jpeg|png|webp)$",x["title"],re.I)]
            return [x for x in names if name_in_text(r,x)][:3]
        except Exception as e: print("Category failed",r["name"],str(e)[:110],flush=True)
    return []
with cf.ThreadPoolExecutor(max_workers=3) as pool:
    targets=[r for r in records if r.get("identity") and not r.get("cached") and not r["candidates"]]
    for r,files in zip(targets,pool.map(category_files,targets)):r["candidates"]+=files
allfiles=list(dict.fromkeys(x for r in records for x in r["candidates"]))
infos={}
for group in chunks(allfiles,15):
    try:
        q=api("commons.wikimedia.org",{"action":"query","redirects":1,"prop":"imageinfo","iiprop":"url|size|mime|extmetadata","iiurlwidth":500,"titles":"|".join("File:"+x for x in group)}).get("query",{})
        direct={fn(p["title"]):p["imageinfo"][0] for p in q.get("pages",[]) if p.get("imageinfo")}
        links={fn(x["from"]):fn(x["to"]) for k in ("normalized","redirects") for x in q.get(k,[])}
        for x in group:
            k=fn(x);seen=set()
            while k in links and k not in seen:seen.add(k);k=links[k]
            if k in direct:infos[fn(x)]=direct[k]
    except Exception as e: print("Commons batch failed:",str(e)[:180],flush=True)
def licensed(i):
    name=value(i,"LicenseShortName")
    return bool(name and re.search(r"CC BY(?:-SA)?\s|CC0|Public domain|PDM|政府網站資料開放|Government Website Open",name,re.I) and not re.search(r"NC|ND|noncommercial|non-commercial|fair use",name,re.I))
def download(r):
    if r.get("cached"):return r["cached"]
    # Do not repeat a false match: this entry needs an independently vetted portrait.
    if r["key"]=="9d392e048f759a91":
        return {**{k:r[k] for k in ("key","name","zh")}, "wikidata":"Q707349", "profile":"https://en.wikipedia.org/wiki/Chang_Yu-sheng", "status":"missing", "reason":"Former image shows his guitar only; a verified, reusable portrait is still needed."}
    base={k:r[k] for k in ("key","name","zh")}
    base.update({"wikidata":r.get("identity"),"profile":r.get("profile")})
    failures=[]
    if not r.get("identity"):
        return {**base,"status":"missing","reason":"No unambiguous biographical match"}
    for f in r["candidates"]:
        i=infos.get(fn(f))
        if not i or not licensed(i):failures.append(f+": no verified reusable license");continue
        artist=value(i,"Artist")
        if not artist and not re.search("public domain|CC0",value(i,"LicenseShortName"),re.I):failures.append(f+": missing artist");continue
        # Explicit previous file may not be the page-linked portrait. Require identifying text.
        if f==r["preferred"] and f not in r["candidates"][1:] and not name_in_text(r,f+" "+value(i,"ImageDescription")+" "+value(i,"ObjectName")):
            # A linked lead image / Wikidata portrait remains acceptable.
            ent=entities.get(r["identity"],{})
            linked=[x for x in claims(ent,"P18") if isinstance(x,str)]
            linked += [p.get("pageimage","") for p in [zhpages.get(r["title"],{}),enpages.get(r["en"],{})] if p.get("pageprops",{}).get("wikibase_item")==r["identity"]]
            if fn(f) not in [fn(x) for x in linked]:failures.append(f+": prior filename not linked to subject");continue
        urls=[i.get("thumburl")]
        if i.get("size",0)<16_000_000:urls.append(i.get("url"))
        for url in dict.fromkeys(x for x in urls if x and urlparse(x).hostname=="upload.wikimedia.org"):
            try:
                raw=get(url,timeout=22).content
                if len(raw)>20_000_000:raise ValueError("image too large")
                im=Image.open(io.BytesIO(raw));im.verify()
                im=ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert("RGB")
                if im.width<90 or im.height<90:raise ValueError("insufficient resolution")
                im.thumbnail((600,750),Image.Resampling.LANCZOS)
                name=r["key"]+".webp"
                im.save(assets/name,"WEBP",quality=85,method=4)
                with Image.open(assets/name) as check:check.verify()
                return {**base,"status":"saved","file":name,"width":im.width,"height":im.height,"source":i["descriptionurl"],"original_url":i["url"],"source_file":f,"artist":artist or "Not specified (public domain)","license":value(i,"LicenseShortName"),"license_url":value(i,"LicenseUrl"),"date":value(i,"DateTimeOriginal"),"bytes":(assets/name).stat().st_size,"verification":"biographical entity linked; reusable license and decoded image checked; not individual visual review"}
            except Exception as e:failures.append(f+": "+str(e)[:120])
    return {**base,"status":"missing","reason":"; ".join(failures)[:500] or "No reusable portrait linked"}
with cf.ThreadPoolExecutor(max_workers=4) as pool:
    results=list(pool.map(download,records))
for r,x in zip(records,results):
    c=r["card"];fig=c.find("figure")
    if not fig:fig=soup.new_tag("figure");c.insert(0,fig)
    fig.clear()
    if x["status"]=="saved":
        link=soup.new_tag("a",href=x["source"])
        img=soup.new_tag("img",src="/sukuasli/images/people/"+x["file"],alt=r["name"]+" — "+r["zh"],loading="lazy",decoding="async",width=str(x["width"]),height=str(x["height"]))
        link.append(img);fig.append(link)
        caption=soup.new_tag("figcaption")
        caption.append(x["artist"]+" · ")
        lic=soup.new_tag("a",href=x["license_url"] or x["source"]);lic.string=x["license"];caption.append(lic)
        if x.get("date"):caption.append(" · "+x["date"])
        caption.append(" · "+x.get("changes","WebP / resized")+" · ")
        source=soup.new_tag("a",href=x["source"]);source.string="Sumber foto / 照片來源";caption.append(source)
        if x.get("credit_url"):
            caption.append(" · ")
            credit=soup.new_tag("a",href=x["credit_url"]);credit.string="Dokumentasi resmi / 官方原文";caption.append(credit)
        fig.append(caption)
    else:
        slot=soup.new_tag("div",attrs={"class":"photo-slot"})
        span=soup.new_tag("span",attrs={"data-id":"Foto berlisensi bebas belum ditemukan","data-zh":"尚未找到可自由使用的照片","data-en":"No reusable photo located"});span.string="Foto berlisensi bebas belum ditemukan";slot.append(span);fig.append(slot)
        caption=soup.new_tag("figcaption")
        source=soup.new_tag("a",href=x.get("profile") or "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search="+quote(r["zh"]));source.string="Profil / 資料";caption.append(source);fig.append(caption)
    c["data-photo-status"]=x["status"]
# Retain search/filter logic, remove browser-side Wikipedia/Commons lookup completely.
for tag in soup.find_all("script"):
    body=tag.string or tag.get_text()
    if "async function photo(c)" in body:
        start=body.index("const plain=")
        tag.string=body[:start]+"})();"
# Add factual count, not a promise.
saved=sum(x["status"]=="saved" for x in results)
summary=soup.select_one("#photo-summary")
if summary:summary.decompose()
summary=soup.new_tag("p",id="photo-summary",attrs={"class":"note"})
span=soup.new_tag("span",attrs={"data-id":f"{saved} dari {len(cards)} kartu profil memiliki foto lokal. Foto lainnya belum ditemukan dengan lisensi yang dapat digunakan. Tidak ada pencarian foto otomatis saat halaman dibuka.","data-zh":f"{len(cards)}張人物卡中有{saved}張已儲存本地照片，其餘尚未找到可使用的授權照片。瀏覽時不再即時搜尋照片。","data-en":f"{saved} of {len(cards)} profile cards have local photos. Reusable photos have not been located for the others. No live photo lookup is performed."})
span.string=span["data-id"];summary.append(span)
soup.select_one("#tokoh h2").insert_after(summary)
for p in soup.select("#direktori-tokoh > p"):
    sp=p.find("span",attrs={"data-id":True})
    if sp and "Foto hanya ditampilkan" in sp["data-id"]:
        for key in ["data-id","data-zh","data-en"]: 
            sp[key]=sp[key].replace("Foto hanya ditampilkan jika tersedia dari Wikimedia Commons dengan informasi lisensi; jika tidak tersedia, nama dan sumber tetap ditampilkan.","Foto disimpan sebagai aset lokal setelah pemeriksaan sumber dan lisensi. Nama dan sumber dipertahankan bila foto tidak tersedia.")
        sp.string=sp["data-id"]
# Make local photos layout-stable and prevent broken external photo images.
assert len(soup.select(".person-card,.directory-card"))==len(cards)
assert len(soup.select(".person-card img,.directory-card img"))==saved
for img in soup.select(".person-card img,.directory-card img"):
    assert img["src"].startswith("/sukuasli/images/people/")
    assert (root/"images"/"people"/img["src"].split("/")[-1]).is_file()
assert "async function photo(c)" not in str(soup)
assert soup.select_one('img[src="/sukuasli/images/peta-suku-asli-taiwan-berwarna.webp"]')
# A widespread source failure should not overwrite the existing gallery.
manifest={"checked_at":datetime.now(timezone.utc).isoformat(),"cards":len(cards),"saved":saved,"missing":len(cards)-saved,"profiles":results}
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("PHOTO_RESULT",json.dumps({"cards":len(cards),"saved":saved,"missing":len(cards)-saved}),flush=True)
if saved==0:raise RuntimeError("No photos retrieved; preserving existing page")
page.write_text(str(soup),encoding="utf-8")
