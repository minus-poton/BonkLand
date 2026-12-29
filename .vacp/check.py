import hashlib, json, pathlib, re, subprocess, sys
v = pathlib.Path(__file__).resolve().parent
root = v.parent
def read(name):
    return json.loads((v/name).read_text(encoding="utf8"))
def require(ok,why):
    if not ok:
        raise ValueError(why)
def graph(tasks):
    ids={t["id"]:t for t in tasks}
    require(len(ids)==len(tasks),"duplicate")
    done=set()
    locks=[]
    while len(done)<len(ids):
        ready=[t for t in tasks if t["id"] not in done and set(t["depends"])<=done]
        require(ready,"cycle or missing dependency")
        for t in ready:
            require({"id","scope","base","depends","owner","acceptance","evidence","status"}<=t.keys(),"schema")
            require(t["scope"] and all(x and not x.startswith("/") and ".." not in x.split("/") and str(pathlib.PurePosixPath(x))==x and x!="." for x in t["scope"]) and re.fullmatch("[a-f0-9]{40}",t["base"]),"scope/base")
            require(t["status"] in ["queued","active","blocked","review","accepted"],"status")
            if t["status"] in ["active","review","accepted"]:
                require(t["owner"] and all(ids[d]["status"]=="accepted" for d in t["depends"]),"dependency")
            if t["status"] in ["active","review"]:
                for path in t["scope"]:
                    require(not any((path+"/").startswith(x+"/") or (x+"/").startswith(path+"/") for x in locks),"scope overlap")
                    locks.append(path)
            if t["status"]=="accepted":
                require(t["owner"] and t["evidence"],"self-review evidence")
            for p in t["evidence"]:
                require((v/p).resolve().is_relative_to(v/"evidence") and (v/p).is_file(),p)
            done.add(t["id"])
    return ids
tasks=read("queue.json")
ids=graph(tasks)
state=read("state.json")
require(state["next"] in ids and read("agents.json")["limit"]<=6,"state")

for name in "START RULES CANON VISION TASKS ROADMAP ARCHITECTURE DECISIONS CHECKPOINT".split():
    require((v/(name+".md")).stat().st_size>0,name)
mode=sys.argv[1] if len(sys.argv)>1 else "verify"
require(mode in ("pack","verify","test"),"mode")
if mode=="pack":
    print(json.dumps(ids[sys.argv[2]],ensure_ascii=False,indent=2))
else:
    baseline=read("baseline.json")
    changed=[]
    missing=[]
    for name,expected in baseline.items():
        path=root/name
        if not path.is_file():
            missing.append(name)
            continue
        data=path.read_bytes()
        if hashlib.sha1(b"blob "+str(len(data)).encode()+bytes(1)+data).hexdigest()!=expected:
            changed.append(name)
    html=(root/"index.html").read_text(encoding="utf8")
    scripts=re.findall(r"<script\b([^>]*)>(.*?)</script>",html,re.S|re.I)
    require(scripts,"no scripts")
    unknown=[]
    errors=[]
    for i,(attrs,body) in enumerate(scripts,1):
        match=re.search(r"""\bsrc\s*=\s*['"]([^'"]+)""",attrs,re.I)
        src="inline "+str(i)
        if match:
            src=match[1].split("?",1)[0]
            if src not in baseline:
                unknown.append(src)
            path=(root/src).resolve()
            if not path.is_relative_to(root) or not path.is_file():
                errors.append(src)
                continue
            body=path.read_text(encoding="utf8")
        if mode=="test" and subprocess.run(["node","--check"],input=body.encode(),timeout=30).returncode:
            errors.append(src)
    print(json.dumps(dict(files=len(baseline),changed=changed,missing=missing,untrackedScripts=unknown,
                          scriptCount=len(scripts),syntaxChecked=mode=="test",errors=errors),ensure_ascii=False))
    if missing or errors:
        sys.exit("FAIL missing files or invalid scripts")
    if changed or unknown:
        sys.exit("REVIEW baseline differs. Approval required.")
    print("PASS queue, locks, documents, baseline"+(", JS syntax" if mode=="test" else ""))
