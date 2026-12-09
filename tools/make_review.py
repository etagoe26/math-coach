"""Write the parent-review page for a course as one stand-alone HTML file.

There's no Node on this Mac, so the ES modules are bundled into one script (each module wrapped in
its own function, imports turned into lookups) and run with macOS JavaScript for Automation.

    python3 tools/make_review.py g9 OUTPUT.html
"""
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
COURSES = {
    "g9": {
        "title": "Math Coach Grade 9 (MTH1W): lessons for review",
        "intro": "Every Grade 9 lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. Please note anything that is wrong "
                 "or unclear: nothing is published until you say OK.",
        "units": ("js/g9.js", "G9"), "makers": ("js/gen9.js", "GEN9"),
    },
    "g10": {
        "title": "Math Coach Grade 10 (MPM2D): lessons for review",
        "intro": "Every Grade 10 lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. Please note anything that is wrong "
                 "or unclear: nothing is published until you say OK.",
        "units": ("js/g10.js", "G10"), "makers": ("js/gen10.js", "GEN10"),
    },
    "g11": {
        "title": "Math Coach Grade 11 (MCR3U): lessons for review",
        "intro": "Every Grade 11 Functions lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. Please note anything that is wrong "
                 "or unclear: nothing is published until you say OK.",
        "units": ("js/g11.js", "G11"), "makers": ("js/gen11.js", "GEN11"),
    },
    "mhf4u": {
        "title": "Math Coach Grade 12 Advanced Functions (MHF4U): lessons for review",
        "intro": "Every Grade 12 Advanced Functions lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. Please note anything that is wrong "
                 "or unclear: nothing is published until you say OK.",
        "units": ("js/mhf4u.js", "MHF4U"), "makers": ("js/genmhf4u.js", "GENMHF4U"),
    },
}
ORDER = ["js/format.js", "js/expr.js", "js/answers.js", "js/checker.js", "js/figures.js",
         "js/gen-util.js", "js/g9.js", "js/gen9.js", "js/g10.js", "js/gen10.js", "js/g11.js", "js/gen11.js",
         "js/mhf4u.js", "js/genmhf4u.js", "tools/review_render.js"]


def wrap(rel):
    src = (ROOT / rel).read_text()
    base = (ROOT / rel).parent

    def imp(m):
        names, path = m.group(1), m.group(2)
        key = str((base / path).resolve().relative_to(ROOT))
        names = re.sub(r"\s+as\s+", ": ", names)
        return f"const {{{names}}} = __mods[{key!r}];"

    src = re.sub(r'^import\s*\{([^}]*)\}\s*from\s*"([^"]+)";', imp, src, flags=re.M)
    exported = re.findall(r"^export\s+(?:async\s+)?(?:function|const|let|class)\s+([A-Za-z_$][\w$]*)", src, flags=re.M)
    for block in re.findall(r"^export\s*\{([^}]*)\};?", src, flags=re.M):
        exported += [n.strip() for n in block.split(",") if n.strip()]
    src = re.sub(r"^export\s*\{[^}]*\};?", "", src, flags=re.M)
    src = re.sub(r"^export\s+", "", src, flags=re.M)
    return f"__mods[{rel!r}] = (() => {{\n{src}\nreturn {{ {', '.join(sorted(set(exported)))} }};\n}})();\n"


def main():
    course, out = sys.argv[1], pathlib.Path(sys.argv[2])
    c = COURSES[course]
    js = "const __mods = {};\n" + "".join(wrap(f) for f in ORDER)
    js += (f"const {{ renderPage }} = __mods['tools/review_render.js'];\n"
           f"renderPage({{ title: {c['title']!r}, intro: {c['intro']!r}, "
           f"units: __mods[{c['units'][0]!r}].{c['units'][1]}, makers: __mods[{c['makers'][0]!r}].{c['makers'][1]} }});\n")
    res = subprocess.run(["osascript", "-l", "JavaScript", "-"], input=js, capture_output=True, text=True)
    if res.returncode:
        raise SystemExit(res.stderr[-2000:])
    out.write_text(res.stdout.rstrip("\n"))
    print(f"{out} ({out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
