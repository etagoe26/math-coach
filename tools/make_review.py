"""Write the parent-review page for a course as one stand-alone HTML file.

There's no Node on this Mac, so the ES modules are bundled into one script (each module wrapped in
its own function, imports turned into lookups) and run with macOS JavaScript for Automation.

    python3 tools/make_review.py g9 OUTPUT.html
"""
import json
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
    "mdm4u": {
        "title": "Math Coach Grade 12 Data Management (MDM4U): lessons for review",
        "intro": "Every Grade 12 Data Management lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. The course's culminating investigation "
                 "(a long project) can't be practised here; the Unit 6 lesson mentions it. Please note anything that is "
                 "wrong or unclear: nothing is published until you say OK.",
        "units": ("js/mdm4u.js", "MDM4U"), "makers": ("js/genmdm4u.js", "GENMDM4U"),
        "marking": [
            ["Counts", "The number, with or without thousands spaces or commas (40 320 or 40,320), or the expression itself: 8!, 8!/5!, P(8, 3), C(8, 3). The keypad has !, C( and P( keys."],
            ["Exact probabilities", "Any exact form of the same value: 3/8, 6/16, 0.375 or 37.5%. A rounded decimal such as 0.38 gets a message asking for the exact value."],
            ["\u201cRound to 4 decimal places\u201d", "Right if it rounds to the answer at 4 places. Fewer places gets a message asking for 4. Answers worked from a z-table or from a calculator both count."],
            ["Percentiles and cut-off scores", "A small margin is allowed (about half a percent of a standard deviation, plus 0.1), so table and calculator values both count."],
            ["Statistics (mean, standard deviation, r, slope)", "Rounded as the question asks. The question says population or sample; using the other one gets a message naming the right divisor (n or n \u2212 1)."],
            ["Multiple choice", "She taps a letter; the right option is outlined in green on this page."],
        ],
    },
    "mcv4u": {
        "title": "Math Coach Grade 12 Calculus and Vectors (MCV4U): lessons for review",
        "intro": "Every Grade 12 Calculus and Vectors lesson, and sample questions at each level with the answer, the hints and the "
                 "mistake messages. In the app the numbers change every time. Calculus with trig is in radians. Please note "
                 "anything that is wrong or unclear: nothing is published until you say OK.",
        "units": ("js/mcv4u.js", "MCV4U"), "makers": ("js/genmcv4u.js", "GENMCV4U"),
        "marking": [
            ["Derivatives", "Any equal expression, with or without a name on the left: f\u2032(x) = \u2026, y\u2032 = \u2026, dy/dx = \u2026 or just the right side. 2x(3x + 1) and 6x\u00b2 + 2x both count."],
            ["Trig derivatives", "Checked with x in radians, so cos x is right for d/dx sin x. A missing chain factor or a wrong sign gets its own message."],
            ["Limits", "A number, or a choice when the limit is infinite, one-sided or does not exist."],
            ["Vectors", "[a, b, c] in square or round brackets, or ai + bj + ck. Exact components (fractions, roots) where asked."],
            ["Lines in 3-D", "Vector, parametric or symmetric form, with any point on the line and any multiple of the direction."],
            ["Planes", "Ax + By + Cz + D = 0 or any multiple or rearrangement of it."],
            ["\u201cRound to\u201d answers", "Right if it rounds to the answer at the places asked."],
            ["Multiple choice", "She taps a letter; the right option is outlined in green on this page."],
        ],
    },
}
ORDER = ["js/format.js", "js/expr.js", "js/answers.js", "js/checker.js", "js/figures.js",
         "js/gen-util.js", "js/g9.js", "js/gen9.js", "js/g10.js", "js/gen10.js", "js/g11.js", "js/gen11.js",
         "js/mhf4u.js", "js/genmhf4u.js", "js/mdm4u.js", "js/genmdm4u.js", "js/mcv4u.js", "js/genmcv4u.js", "tools/review_render.js"]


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
           f"units: __mods[{c['units'][0]!r}].{c['units'][1]}, makers: __mods[{c['makers'][0]!r}].{c['makers'][1]}, "
           f"marking: {json.dumps(c.get('marking', []))} }});\n")
    res = subprocess.run(["osascript", "-l", "JavaScript", "-"], input=js, capture_output=True, text=True)
    if res.returncode:
        raise SystemExit(res.stderr[-2000:])
    out.write_text(res.stdout.rstrip("\n"))
    print(f"{out} ({out.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
