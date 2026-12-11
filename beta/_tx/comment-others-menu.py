import re
from pathlib import Path

root = Path(r"c:\Users\user\Desktop\TGiPASS-main\admin")
pattern = re.compile(
    r"(?P<indent>[ \t]*)<li class=\"uh-dropdown\">\s*"
    r"<a href=\"#\"><i data-lucide=\"grid-2x2\"></i> Other's <i data-lucide=\"chevron-down\"></i></a>\s*"
    r"<ul class=\"uh-submenu\">.*?</ul>\s*"
    r"</li>",
    re.DOTALL,
)

count = 0
for path in root.rglob("*.html"):
  if "_tx" in path.parts:
    continue
  text = path.read_text(encoding="utf-8", errors="replace")

  def wrap(m):
    block = m.group(0)
    stripped = block.lstrip()
    if stripped.startswith("<!--"):
      return block
    indent = m.group("indent")
    inner = block.strip()
    return indent + "<!-- " + inner + " -->"

  new_text, n = pattern.subn(wrap, text)
  if n:
    path.write_text(new_text, encoding="utf-8", newline="\r\n")
    count += 1
    print(path)

print("updated", count, "files")