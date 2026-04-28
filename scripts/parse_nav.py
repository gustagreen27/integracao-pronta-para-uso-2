"""
Parser do nav.html para extrair toda a estrutura de geradores e gerar SQL.
Usa apenas a stdlib (html.parser).
"""
import re
import os
from html.parser import HTMLParser

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
HTML_PATH = os.path.join(SCRIPT_DIR, "nav.html")
SQL_PATH = os.path.join(SCRIPT_DIR, "seed-generators.sql")


class Node:
    __slots__ = ("name", "icon", "href", "children", "parent")

    def __init__(self, name=None, icon=None, href=None, parent=None):
        self.name = name
        self.icon = icon
        self.href = href
        self.children = []
        self.parent = parent


class NavParser(HTMLParser):
    """
    Constrói uma árvore baseada em <li>...</li> aninhados.
    Cada <li> é um Node. Dentro do shallow content (sem entrar em <ul> aninhado)
    tentamos achar:
      - <h3>NAME</h3>
      - background-image:url('ICON')
      - <a href="HREF">  (presença indica leaf)
    """

    def __init__(self):
        super().__init__()
        self.root = Node(name="__ROOT__")
        self.stack = [self.root]      # pilha de <li> abertos
        self.ul_depth = [0]           # profundidade de <ul> dentro do li atual
        self.text_capture = []        # captura texto do h3 atual
        self.capturing_h3 = False
        # buffer de atributos style/href encontrados ANTES do primeiro <ul> filho
        self.collect_meta = True       # coletando metadados do li atual (icon/href/h3)
        self.current_li = None
        self.li_stack_meta_seen_first_ul = []  # marca por li se já entrou em ul filho

    def handle_starttag(self, tag, attrs):
        attrs_d = dict(attrs)
        if tag == "li":
            parent = self.stack[-1]
            node = Node(parent=parent)
            parent.children.append(node)
            self.stack.append(node)
            self.li_stack_meta_seen_first_ul.append(False)
            self.current_li = node

        elif tag == "ul":
            # Marcar o li atual como tendo entrado em ul filho (não captura mais metadados)
            if self.li_stack_meta_seen_first_ul:
                self.li_stack_meta_seen_first_ul[-1] = True

        elif tag == "div":
            # Pegar background-image do style se ainda capturando meta do li atual
            if self._can_collect_meta():
                style = attrs_d.get("style", "")
                m = re.search(r"background-image:\s*url\(['\"]?([^)'\"]+)['\"]?\)", style)
                if m and self.current_li is not None and self.current_li.icon is None:
                    self.current_li.icon = m.group(1)

        elif tag == "a":
            if self._can_collect_meta():
                href = attrs_d.get("href")
                if href and self.current_li is not None and self.current_li.href is None:
                    self.current_li.href = href

        elif tag == "h3":
            if self._can_collect_meta():
                self.capturing_h3 = True
                self.text_capture = []

    def handle_endtag(self, tag):
        if tag == "li":
            if self.stack and self.stack[-1] is not self.root:
                self.stack.pop()
            if self.li_stack_meta_seen_first_ul:
                self.li_stack_meta_seen_first_ul.pop()
            self.current_li = self.stack[-1] if self.stack and self.stack[-1] is not self.root else None
        elif tag == "h3":
            if self.capturing_h3 and self.current_li is not None and self.current_li.name is None:
                text = "".join(self.text_capture).strip()
                if text:
                    self.current_li.name = text
            self.capturing_h3 = False
            self.text_capture = []

    def handle_data(self, data):
        if self.capturing_h3:
            self.text_capture.append(data)

    def _can_collect_meta(self):
        # Só coleta metadados do li atual antes de entrar em ul filho
        if not self.li_stack_meta_seen_first_ul:
            return False
        return not self.li_stack_meta_seen_first_ul[-1]


def slugify(s, max_len=60):
    s = re.sub(r"[^a-zA-Z0-9]+", "_", s).strip("_").lower()
    return s[:max_len]


def assign_ids(root):
    """Atribui id único para cada nó.
    - Se tem href '/en/<slug>' → usa slug
    - Senão → path slugificado
    Resolve duplicatas com sufixo _2, _3...
    """
    used = set()
    def walk(node, path):
        for child in node.children:
            new_path = path + [child.name or "node"]
            cid = None
            if child.href:
                m = re.search(r"/en/([a-zA-Z0-9_\-/]+)", child.href)
                if m:
                    cid = re.sub(r"[^a-zA-Z0-9_]+", "_", m.group(1)).strip("_").lower()
            if not cid:
                cid = "__".join(slugify(p) for p in new_path)
            base = cid
            n = 2
            while cid in used:
                cid = f"{base}_{n}"
                n += 1
            used.add(cid)
            child.id = cid
            walk(child, new_path)
    walk(root, [])


def flatten(root):
    rows = []
    def walk(node, parent_id, depth):
        order = 0
        for child in node.children:
            if child.name is None:
                # Skip nós sem nome (li decorativos)
                walk(child, parent_id, depth)
                continue
            is_leaf = bool(child.href) and not child.children
            rows.append({
                "id": child.id,
                "parent_id": parent_id,
                "name": child.name,
                "icon": child.icon,
                "href": child.href,
                "sort_order": order,
                "is_leaf": is_leaf,
            })
            order += 1
            walk(child, child.id, depth + 1)
    walk(root, None, 0)
    return rows


def sql_escape(v):
    if v is None:
        return "NULL"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, int):
        return str(v)
    return "'" + str(v).replace("'", "''") + "'"


def main():
    with open(HTML_PATH, "r", encoding="utf-8") as f:
        html = f.read()

    print(f"HTML size: {len(html)} chars")
    parser = NavParser()
    parser.feed(html)

    assign_ids(parser.root)
    rows = flatten(parser.root)

    # Estatísticas por raiz
    by_root = {}
    id_to_row = {r["id"]: r for r in rows}
    for r in rows:
        cur = r
        while cur["parent_id"]:
            cur = id_to_row.get(cur["parent_id"])
            if not cur:
                break
        root_name = cur["name"] if cur else "?"
        by_root[root_name] = by_root.get(root_name, 0) + 1

    print(f"Total de itens: {len(rows)}")
    print(f"Por raiz: {by_root}")

    # Validar duplicatas
    ids = [r["id"] for r in rows]
    if len(set(ids)) != len(ids):
        from collections import Counter
        dups = [k for k, v in Counter(ids).items() if v > 1]
        print(f"DUPLICATAS: {dups[:10]}")

    # Gerar SQL
    parts = ["-- Auto-gerado por parse_nav.py", "DELETE FROM public.menu_items WHERE parent_id IS NULL;", ""]
    chunk_size = 100
    for i in range(0, len(rows), chunk_size):
        chunk = rows[i:i + chunk_size]
        values = ",\n".join(
            f"  ({sql_escape(r['id'])}, {sql_escape(r['parent_id'])}, {sql_escape(r['name'])}, "
            f"{sql_escape(r['icon'])}, {sql_escape(r['href'])}, {r['sort_order']}, {sql_escape(r['is_leaf'])})"
            for r in chunk
        )
        parts.append(
            f"INSERT INTO public.menu_items (id, parent_id, name, icon, href, sort_order, is_leaf) VALUES\n{values};\n"
        )
    parts.append("SELECT count(*) AS total FROM public.menu_items;")

    sql = "\n".join(parts)
    with open(SQL_PATH, "w", encoding="utf-8") as f:
        f.write(sql)

    print(f"SQL gerado: {SQL_PATH}")
    print(f"Tamanho SQL: {len(sql)} chars")
    # Imprimir primeiros 5 e últimos 5 IDs para sanity check
    print("Primeiros IDs:", [r["id"] for r in rows[:8]])
    print("Últimos IDs:", [r["id"] for r in rows[-8:]])


if __name__ == "__main__":
    main()
