import re
import json
from pathlib import Path

src = Path(__file__).parent / "header02.txt"
html = src.read_text(encoding="utf-8")

ul_start = html.find('<ul itemscope="" itemtype="https://schema.org/ItemList" itemprop="about">')
sliced = html[ul_start:]

pattern = re.compile(
    r'<li[^>]*>|</li>|<ul[^>]*>|</ul>|<h3[^>]*>([^<]+)</h3>|<h4[^>]*>([^<]+)</h4>|background-image:url\(\'([^\']+)\'\)|<a[^>]*href="([^"]+)"[^>]*class="generator-menu__type-button"'
)

tokens = []
for m in pattern.finditer(sliced):
    txt = m.group(0)
    if txt.startswith('<li'):
        tokens.append(('li-open',))
    elif txt == '</li>':
        tokens.append(('li-close',))
    elif txt.startswith('<ul'):
        tokens.append(('ul-open',))
    elif txt == '</ul>':
        tokens.append(('ul-close',))
    elif m.group(1):
        tokens.append(('h3', m.group(1)))
    elif m.group(2):
        tokens.append(('h4', m.group(2)))
    elif m.group(3):
        tokens.append(('icon', m.group(3)))
    elif m.group(4):
        tokens.append(('href', m.group(4)))

pos = 0

def parse_list():
    global pos
    items = []
    while pos < len(tokens):
        tok = tokens[pos]
        if tok[0] == 'ul-close':
            pos += 1
            return items
        if tok[0] == 'li-open':
            pos += 1
            items.append(parse_item())
        else:
            pos += 1
    return items

def parse_item():
    global pos
    item = {'name': None, 'icon': None, 'href': None, 'children': []}
    while pos < len(tokens):
        tok = tokens[pos]
        if tok[0] == 'li-close':
            pos += 1
            return item
        if tok[0] in ('h3', 'h4'):
            if not item['name']:
                item['name'] = tok[1]
            pos += 1
        elif tok[0] == 'icon':
            if not item['icon']:
                item['icon'] = tok[1]
            pos += 1
        elif tok[0] == 'href':
            if not item['href']:
                item['href'] = tok[1]
            pos += 1
        elif tok[0] == 'ul-open':
            pos += 1
            children = parse_list()
            item['children'].extend(children)
        else:
            pos += 1
    return item

while pos < len(tokens) and tokens[pos][0] != 'ul-open':
    pos += 1
pos += 1
tree = parse_list()

out = Path(__file__).parent / "parsed-menu.json"
out.write_text(json.dumps(tree, indent=2, ensure_ascii=False))

def count_total(items):
    n = 0
    for it in items:
        n += 1
        n += count_total(it['children'])
    return n

def print_tree(items, depth=0):
    for it in items:
        href = f" [{it['href']}]" if it['href'] else ""
        print(f"{'  ' * depth}- {it['name']}{href}")
        if it['children']:
            print_tree(it['children'], depth + 1)

print_tree(tree)
print(f"\nTop-level: {len(tree)}, Total items: {count_total(tree)}")
