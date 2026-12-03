"""Build original layered vector evolutions and QT2D sheets from the adopted pose masters.
Only these authored families are touched. Run at repo root with Python 3 and ImageMagick.
"""
from pathlib import Path
from hashlib import sha256
from base64 import b64encode
from subprocess import check_output
from html import escape
import json
import re

ROOT = Path("public/assets/devil-tools/neon-nuisances")
WEB = "/" + str(ROOT.relative_to("public"))
POSES = ("idle", "blink", "bounce", "mischief")
FRAMES = {p: dict(x=2 + i % 2 * 260, y=2 + i // 2 * 260, w=256, h=256)
          for i, p in enumerate(POSES)}
# Family-specific silhouettes and sigils. Canvas coordinates are anchored behind or below
# the face so the base blink/mischief work stays visible. Third forms gain a second crest.
# Palette: rim, low light, ink. Geometry: first silhouette, sigil, final-form silhouette.
ART = {
 "pippa": ("#ffda70","#cc5b43","#362033","M110 372Q47 335 67 273Q77 305 118 280L153 321 141 379Z M392 335Q439 313 453 259Q479 333 422 383L387 373Z","M256 347q-26 15-12 44 12 16 24 0 14-29-12-44Zm0 13q-7 12 0 23 7-11 0-23Z","M178 103Q182 58 216 68L241 89 257 43 278 86 308 63Q342 58 340 107Z",256,380),
 "nib": ("#efb0ff","#6f4eb4","#231934","M71 347Q39 279 28 290L83 417 184 436 165 361Z M443 347Q471 279 484 290L427 417 328 436 347 361Z","M230 372l22-16 19 21 21-16-16 34-29 4Z","M106 105l31-56 42 62-34-15ZM407 105l-31-56-42 62 34-15Z",256,378),
 "glim": ("#91fff7","#2c877e","#152e43","M34 357Q82 353 110 290Q128 332 101 369L71 413 35 398Z M395 367Q445 323 454 264Q484 322 455 381L442 414Z","M256 349l11 18 24 8-24 9-11 18-11-18-24-9 24-8Z","M204 119q-11-43 41-81-11 24 12 31 29 11 13 44ZM306 118q24-7 37-46 20 37-15 67Z",254,375),
 "zuzu": ("#f0ff8c","#6d9a47","#263923","M58 379Q61 343 93 323L110 367 98 411 70 409Z M438 369Q423 324 459 301L475 349 470 399 449 411Z","M239 356h34l-4 17 14 27q-13 19-50 0l14-27ZM240 394h30","M143 131Q97 102 113 65l41 18 19 31Zm197-18q16-39 63-37l-8 36-33 20Z",256,388),
 "kiki": ("#84fff0","#9d589c","#312445","M54 367l58-47 58 65-27 50-78-33Z M347 388l71-53 53 41-30 56-70 10Z","M221 366l32 12 31-12-12 38-19 12-20-12Z M240 394h25","M130 148l-44-83 62 35 12 39Zm246-4 45-74-62 30-11 38Z",256,392),
 "emberbun": ("#ffe183","#df7545","#512738","M55 391q52-27 52-103 44 46 38 91l-24 42-40 18Z M372 393q12-78 61-111-3 45 16 76l-3 60-55 22Z","M257 351l-8 26 16 3-10 33q33-15 20-43Z","M127 162Q102 132 108 96q28 15 43 40Zm230-29q8-34 41-52-4 49-26 69Z",258,391),
 "gravebyte": ("#ffabe8","#606c96","#192333","M52 349h53l34 39-22 46H49l-22-43ZM381 388l34-39h52l23 42-22 43h-65Z","M218 376h18l12-16 15 32 11-16h20","M112 120 66 63 83 55l78 52Zm249-14 73-57 13 12-44 68Z M212 119V63h30v44h23V51h29v77Z",256,378),
 "statichex": ("#bfff86","#337b7d","#192e41","M79 388Q-1 352 44 313q37-22 61-5l-19 12q-59 0 8 42Z M419 300q31-17 62 6 39 48-45 85l-17-20q63-29 43-47l-37-10Z","M257 348l23 17v24l-23 18-23-18v-24Z M257 363v30m-11-16h22","M99 174Q80 97 133 55l23 14-32 51 16 37ZM373 151l12-54-16-26 17-14q60 31 36 112Z",256,382),
 "rattlepop": ("#8cfff0","#a84680","#36213b","M56 304l42-26 27 111-42 43-28-28ZM401 279l55 31 6 104-33 28-45-46Z","M256 348l29 26-29 25-29-25Z M256 361v26m-10-13h20","M173 120l-18-49 50 15 51-50 52 50 52-16-23 53-81-34Z",256,377),
 "thornriot": ("#f2ff9b","#9e4785","#342234","M69 347l-25-60 37 14 25-29 20 70 36 38-45 50-42-15Z M420 293l38-41 14 61-5 74-62 57-45-46Z","M220 375q38-44 72 0-34 42-72 0Zm37-13v26","M122 167Q64 126 81 80l28 10 43 62Zm229-15 42-64 30-14q18 48-35 92Z",255,376),
 "volt-imp": ("#eeff80","#6351a1","#271941","M116 322 51 279l16 63-37 23 83 69 49-47-45-20 22-22ZM396 322l65-43-16 63 37 23-83 69-49-47 45-20-22-22Z","M262 344l-37 38h28l-12 30 44-47h-29Z","M157 125 98 56l54 18 19-30 32 83Zm151-6 29-76 22 29 53-19-61 74Z",255,390),
 "crypt-koi": ("#f4ffa9","#378a9c","#203645","M130 205Q91 156 137 87l33 47 58 23-36 58ZM121 323q32 64 114 87l-41-66 37-35-76-30Z","M272 214l27 16-27 16-29-16Z M272 222v16","M225 140q42-75 109-78l-44 53 39 12-54 25Zm101 218 60 29-39 32-47-51Z",272,230),
 "casket-pup": ("#d4ffd2","#82769f","#262944","M72 313l61 36 31 72-69 35-42-54ZM358 349l74-33 22 66-35 65-68-25Z","M231 354h50l-4 38-21 21-21-21Z M245 374h22m-11-11v28","M125 166l-36-37 24-28 53 43Zm222-23 51-44 26 32-37 40Z",256,382),
 "void-sprout": ("#e7c3ff","#65409a","#2d1a44","M65 233l-30-9 29-37 49 20 35 56-45 11ZM411 203l45-13 18 27-39 30-40 12-20-34Z","M234 326l22 14 22-14-7 26-15 23-14-23Z","M186 134Q110 70 143 34l63 51 22 32Zm100-15 22-41 65-44q33 39-47 99Z",255,341),
 "gutterkit": ("#f9dda4","#8f696a","#33283c","M96 337l48-32 42 83-27 61-70-24-31-48ZM351 344l57-32 58 69-57 64-48-27Z","M225 356l27 10 37-10-16 35-16 17-24-22Z M237 378h32","M126 144l-38-45 17-26 63 48Zm221-23 55-46 23 23-36 49Z",257,381),
 "sootsnoot": ("#ffc48c","#575977","#192937","M66 380l31-71 42 31 38 53-28 53-65-10-35-26ZM355 364l38-48 39 16 27 73-24 37-64-4-31-44Z","M230 363l14 34q32 7 37-23l-11-19-7 17-14-25-7 17Z","M117 161l-40-55 5-36 58 25 25 51Zm238-11 20-55 57-25 3 36-38 55Z",256,382),
 "rumblefluff": ("#94fff0","#7472a3","#202940","M70 326Q26 364 73 408l76 13 16-35-42-15-9-38ZM400 326q65 33 23 82l-65 23-22-40 49-23-6-34Z","M256 354l26 23-17 24-26-2-12-24Zm0 10-8 13 8 13 10-13Z","M162 131q-56-18-56-74 37 5 64 40l37 23Zm158-11 27-32q26-27 58-34 0 50-53 79Z",256,378),
 "glittergob": ("#e9ff91","#598f85","#263a3d","M51 376l9-57 28-18 35 23 36 91-51 31-34-26ZM353 415l34-80 39-36 29 18 14 56-26 49-39 27Z","M257 349l33 22-13 33h-39l-15-33Zm0 13-16 12 16 17 16-17Z","M156 149l-19-59 31 5 20-53 38 20 30-38 28 39 41-19 17 50 29-3-14 60Z",256,378),
 "craggle": ("#e8e0f9","#697b8f","#26313e","M61 368l-22-91 73 25 38 53 54 41-24 40-90-13ZM449 367l24-90-74 25-39 53-52 41 23 40 93-13Z","M256 350l31 20-11 33-20 19-22-20-9-32Zm0 13v40m-13-24h26","M113 146 91 57l65 34 23 46Zm220-11 23-45 64-33-21 89Z",256,386),
 "prismare": ("#fff0af","#857ac5","#263451","M94 324q-80 42-57 96 13 24 47 19l-28-24 5-24 64-39ZM410 324q80 42 57 96-13 24-47 19l28-24-5-24-64-39Z","M256 318l26 18-27 22-26-22Z M256 325v25","M148 145q-38-50-1-85l44 37 27-39 38 29 37-29 28 39 42-37q40 35 3 85l-110-27Z",256,332),
}

PREMIUM = {
 "trouble": ("#ffe49b","#a8674c","#30213b",
    "M109 375q-39-31-36-97 40 21 74 8l-7 54-20 46ZM358 315l27-48 42-6 25 37-33 49-42 14Z",
    "M254 356q41 3 80-29l26 11-42 53-43 12-19-20ZM312 352l18 6-17 12-18-6Z",
    "M140 117l-18-67 40 30 28-39 48 67ZM303 116q54-67 108-60-25 20-35 65Z",304,367),
 "skunk-riot": ("#ff9bdd","#963464","#27152e",
    "M75 421l19-53 45 8 37 58-53 30ZM355 349l63-73 23 17-47 69-1 57-45 29-29-34Z",
    "M301 373l86-65 12 16-76 72-14 21-31 7-14-16 4-27Zm75-53 9 10",
    "M150 146q-41-48-13-91l32 20 13-36 27 52Zm199-23 28-63 12 40 35-18-13 63Z",329,395),
}
ART.update(PREMIUM)

def dump(x):
    return json.dumps(x, ensure_ascii=False, separators=(",", ":"))

def body(svg):
    return re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", svg, flags=re.S)

def write_svg(id, name, stage, pose, source):
    rim, shade, ink, silhouette, sigil, crest, x, y = ART[id]
    scale = .9 if stage == 2 else .83
    shift = 512 * (1-scale)/2
    dy = [0,0,-10,4][POSES.index(pose)]
    # Keep the base body in source space; authored props can change the silhouette.
    # Different tint strength per stage, only on the base's colored accent gradient.
    if id in PREMIUM:
        src = f'<defs><image id="qt-premium-master" width="512" height="512" href="{source}"/></defs>'
        motion = ('translate(0 0)','translate(0 12) scale(1 .972)','translate(0 -11)','rotate(-3 256 395)')[POSES.index(pose)]
        src += f'<use href="#qt-premium-master" transform="{motion}"/>'
    else:
        src = re.sub(r"<(?:title|desc)\b[^>]*>.*?</(?:title|desc)>", "", body(source), flags=re.S)
    src = re.sub(r'(<(?:linearGradient|radialGradient)\b[^>]*\bid="accent"[^>]*>\s*<stop\b[^>]*stop-color=")#[0-9a-fA-F]{3,8}', rf'\g<1>{rim if stage==3 else shade}', src, count=1)
    detail=""
    if id=="skunk-riot":
        detail=(f'<path d="M318 381l70-61m-65 66 70-61m-91 68 18-16 7 8-18 16" fill="none" stroke="{rim}" stroke-width="2.6"/>'
                f'<circle cx="301" cy="402" r="4" fill="{rim}"/>'
                + (f'<path d="M112 299l-15 28 16-6-9 25 26-31-15 3 10-21Z" fill="{rim}" stroke="{ink}" stroke-width="4"/>'
                   f'<path d="M426 177l-7 17 16 9-18 6-7 18-5-18-18-8 17-6Z" fill="{rim}" stroke="{ink}" stroke-width="5"/>' if stage==3 else ''))
    if id=="trouble":
        detail=(f'<path d="M271 372l25 6m-15 3 14 3m23-22 9 4" fill="none" stroke="{rim}" stroke-width="3"/>'
                + (f'<path d="M396 107q-17 19-8 34 7 17 34 12-10 12-28 11a26 26 0 0 1 2-57Z" fill="{rim}" stroke="{ink}" stroke-width="5"/>'
                   f'<path d="M228 396q8 15 17 2l-2-10-10 0Z" fill="{rim}" stroke="{ink}" stroke-width="4"/>' if stage==3 else ''))
    safe_name=escape(name)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" role="img" aria-labelledby="title desc">'
            f'<title id="title">{safe_name} · {pose}</title><desc id="desc">Earned stage {stage} of {escape(id)}, with hand-authored silhouette and regalia.</desc>'
            f'<defs><linearGradient id="regalia" x1="0%" y1="0%" x2="30%" y2="100%"><stop stop-color="{rim}"/><stop offset=".43" stop-color="{shade}"/><stop offset="1" stop-color="{ink}"/></linearGradient></defs>'
            f'<g id="qt-growth-s{stage}" transform="translate(0 {dy})" stroke-linejoin="round" stroke-linecap="round">'
            f'<path d="{silhouette}" fill="url(#regalia)" stroke="{ink}" stroke-width="8"/>'
            + (f'<path d="{crest}" fill="url(#regalia)" stroke="{ink}" stroke-width="8"/>' if stage == 3 else '') +
            f'</g><g transform="translate({shift:.2f} {shift:.2f}) scale({scale})">{src}</g>'
            f'<g transform="translate(0 {dy})" stroke-linecap="round" stroke-linejoin="round">'
            f'<path d="{sigil}" fill="{shade}" fill-rule="evenodd" stroke="{ink}" stroke-width="8"/>'
            + (f'<path d="{sigil}" fill="none" stroke="{rim}" stroke-width="3"/><path d="M{x-28} {y+22}q28 17 56 0" fill="none" stroke="{rim}" stroke-width="4"/>' if stage == 3 else f'<path d="{sigil}" fill="none" stroke="{rim}" stroke-width="3"/>') +
            detail + '</g></svg>\n')

def sheet(art, name):
    cells=[]
    master=""
    for i, (pose, svg) in enumerate(art.items()):
        frame=FRAMES[pose]
        data=re.sub(r'\b(id="|url\(#|href="#)([\w-]+)', rf'\g<1>q{i}-\2', body(svg))
        image = re.search(r'<image id="q\d+-qt-premium-master"[^>]*/>', data)
        if image:
            if not master:
                master = re.sub(r'id="q\d+-qt-premium-master"', 'id="atlas-master"', image[0])
            data = data.replace(image[0],"").replace(f"#q{i}-qt-premium-master","#atlas-master")
        cells.append(f'<svg x="{frame["x"]}" y="{frame["y"]}" width="256" height="256" viewBox="0 0 512 512">{data}</svg>')
    return '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="520" viewBox="0 0 520 520" role="img"><title>'+escape(name)+' QT2D atlas</title>'+('<defs>'+master+'</defs>' if master else '')+''.join(cells)+'</svg>\n'

def generate():
    manifest_file=ROOT/"manifest.json"
    manifest=json.loads(manifest_file.read_text())
    catalog_file=Path("public/mascot-qt-catalog.js")
    raw=catalog_file.read_text()
    catalog=json.loads(raw[raw.index("({")+1:raw.rindex(")")])
    cast={c["id"]:c for c in catalog["characters"]}
    names={}
    for m in re.finditer(r"(?:'([a-z0-9-]+)'|([a-z0-9-]+)):\['([^']+)','([^']+)'\]",Path("backend/src/mascot-lineages.js").read_text()):
        names[m[1] or m[2]]=(m[3],m[4])
    server, render, game = {},{},{}
    for c in manifest["characters"]:
        id=c["id"]
        if id not in ART: continue
        variants=c["variants"] if id not in PREMIUM else None
        raster = None
        if id in PREMIUM:
            png = check_output(["magick", str(ROOT/"premium"/id/"idle-256.webp"), "-strip", "-colors", "256", "PNG8:-"])
            raster = "data:image/png;base64," + b64encode(png).decode("ascii")
        server[id]={}
        for stage in (2,3):
            name=names[id][stage-2]
            key=f"qt-{id}-s{stage}"
            assets={p:f"{WEB}/evolutions/{key}-{p}.svg" for p in POSES}
            svgs={p:write_svg(id,name,stage,p,(raster if raster else Path("public"+variants[p]).read_text())) for p in POSES}
            for p,path in assets.items(): Path("public"+path).write_text(svgs[p])
            atlas=f"{WEB}/qt-atlases/{key}.svg"
            Path("public"+atlas).write_text(sheet(svgs,name))
            meta=dict(version=1,source=assets["idle"],image=atlas,width=520,height=520,frames=FRAMES)
            (ROOT/"qt-atlases"/(key+".json")).write_text(json.dumps(meta,indent=2)+"\n")
            c.setdefault("growthVariants",{})[str(stage)]=assets
            form=next(f for f in cast[id]["forms"] if f["stage"]==stage)
            form.update(art=assets["idle"],sharedArt=False,poses=assets)
            server[id][str(stage)]=assets["idle"]
            render[assets["idle"]]=assets
            game[assets["idle"]]=atlas
    manifest_file.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
    catalog_file.write_text(raw[:raw.index("({")+1]+dump(catalog)+");\n")
    return server,render,game

def splice(file,name,js):
    p=Path(file)
    lines=p.read_text().splitlines(keepends=True)
    i=next(i for i,line in enumerate(lines) if line.startswith(f"const {name}=Object.freeze("))
    marker=f"const earnedGrowth{name[0].upper()+name[1:]}="
    prior=next((j for j,line in enumerate(lines) if line.startswith(marker)),None)
    if prior is not None:
        lines[prior]=marker+js+";\n"
    else:
        lines.insert(i,marker+js+";\n")
        lines[i+1]=lines[i+1].replace("Object.freeze({","Object.freeze({..."+marker.removeprefix("const ").removesuffix("=")+",",1)
    p.write_text("".join(lines))

def sync():
    server,render,game=generate()
    ids=dump(list(server))
    evolved=WEB+"/evolutions/qt-"
    atlases=WEB+"/qt-atlases/qt-"
    keys=ids+".flatMap(id=>[2,3].map(stage=>id+'-s'+stage))"
    splice("backend/src/mascot-pets.js","QT_GROWTH_ART",
           f"Object.fromEntries({ids}.map(id=>[id,{{2:'{evolved}'+id+'-s2-idle.svg',3:'{evolved}'+id+'-s3-idle.svg'}}]))")
    splice("public/mascot-renderer.js","poseCatalog",
           f"Object.fromEntries({keys}.map(k=>['{evolved}'+k+'-idle.svg',Object.fromEntries({dump(POSES)}.map(p=>[p,'{evolved}'+k+'-'+p+'.svg']))]))")
    splice("public/mascot-qt2d.js","gameAtlases",
           f"Object.fromEntries({keys}.map(k=>['{evolved}'+k+'-idle.svg',{{path:'{atlases}'+k+'.svg',revision:'20261203-earned2',frames:{dump(FRAMES)}}}]))")
    for f in ("mascot-renderer.js","mascot-qt2d.js","mascot-qt-catalog.js"):
        revision=sha256(Path("public",f).read_bytes()).hexdigest()[:16]
        for p in Path("public").glob("*.html"):
            s=p.read_text()
            d=re.sub(r"/"+re.escape(f)+r"\?v=[^\s\"']+",f"/{f}?v={revision}",s)
            if d!=s:p.write_text(d)

if __name__=="__main__":
    sync()
