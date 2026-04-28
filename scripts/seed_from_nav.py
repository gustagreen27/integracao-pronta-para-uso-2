#!/usr/bin/env python3
"""
Parse nav.html and generate SQL INSERT statements for menu_items table.
Outputs to stdout - redirect to a .sql file or pipe to psql.
"""

import re
import json
from pathlib import Path


def slugify(text: str) -> str:
    """Convert text to a valid ID slug."""
    text = text.lower().strip()
    text = re.sub(r'[^\w\s-]', '', text)
    text = re.sub(r'[\s_-]+', '_', text)
    return text.strip('_')


def extract_icon(tag_content: str) -> str | None:
    """Extract background-image URL from style attribute."""
    match = re.search(r"background-image:\s*url\(['\"]?([^'\")\s]+)['\"]?\)", tag_content)
    if match:
        return match.group(1)
    return None


def extract_href(tag_content: str) -> str | None:
    """Extract href attribute."""
    match = re.search(r'href=["\']([^"\']+)["\']', tag_content)
    if match:
        return match.group(1)
    return None


def extract_h3_text(html: str, start_pos: int) -> tuple[str, int]:
    """Extract text content from <h3>...</h3> starting at position."""
    # Find closing </h3>
    end_tag = html.find('</h3>', start_pos)
    if end_tag == -1:
        return '', start_pos
    content = html[start_pos:end_tag]
    # Remove any nested tags
    content = re.sub(r'<[^>]+>', '', content)
    return content.strip(), end_tag + 5


class Node:
    def __init__(self, name: str = '', icon: str | None = None, href: str | None = None):
        self.name = name
        self.icon = icon
        self.href = href
        self.children: list['Node'] = []
        self.parent: 'Node | None' = None

    def __repr__(self):
        return f"Node({self.name!r}, children={len(self.children)})"


def parse_nav_html(html: str) -> list[Node]:
    """
    Parse the nav HTML and return list of root nodes.
    Structure: <li> contains <h3> for name, style with background-image for icon,
    <a href="..."> for leaf links, and nested <ul> for children.
    """
    roots: list[Node] = []
    stack: list[Node] = []  # Current ancestry
    
    i = 0
    length = len(html)
    current_icon: str | None = None
    
    while i < length:
        # Look for tags
        if html[i] != '<':
            i += 1
            continue
        
        # Find end of tag
        end = html.find('>', i)
        if end == -1:
            break
        
        tag_content = html[i+1:end]
        tag_lower = tag_content.lower()
        
        # Opening <li
        if tag_lower.startswith('li ') or tag_lower == 'li':
            node = Node()
            if stack:
                stack[-1].children.append(node)
                node.parent = stack[-1]
            else:
                roots.append(node)
            stack.append(node)
            current_icon = None
            i = end + 1
            continue
        
        # Closing </li>
        if tag_lower == '/li':
            if stack:
                stack.pop()
            i = end + 1
            continue
        
        # <div with background-image (icon)
        if 'background-image' in tag_content:
            icon = extract_icon(tag_content)
            if icon and stack:
                # Apply to current node if it doesn't have one
                if not stack[-1].icon:
                    stack[-1].icon = icon
                current_icon = icon
            i = end + 1
            continue
        
        # <h3> - name
        if tag_lower.startswith('h3'):
            name, new_pos = extract_h3_text(html, end + 1)
            if name and stack:
                stack[-1].name = name
            i = new_pos
            continue
        
        # <a href="/en/..."> - leaf link
        if tag_lower.startswith('a ') and 'href=' in tag_content:
            href = extract_href(tag_content)
            if href and stack:
                node = stack[-1]
                # If this is a direct child link (not in sub-ul), it's a leaf
                if href.startswith('/en/'):
                    node.href = href
                    # Also try to get the name from the link text
                    link_end = html.find('</a>', end)
                    if link_end != -1:
                        link_text = html[end+1:link_end]
                        link_text = re.sub(r'<[^>]+>', '', link_text).strip()
                        if link_text and not node.name:
                            node.name = link_text
            i = end + 1
            continue
        
        i = end + 1
    
    return roots


def flatten_tree(nodes: list[Node], parent_id: str | None = None) -> list[dict]:
    """Flatten tree to list of rows with unique IDs."""
    rows = []
    used_ids: set[str] = set()
    
    def make_unique_id(base_id: str) -> str:
        if base_id not in used_ids:
            used_ids.add(base_id)
            return base_id
        counter = 2
        while f"{base_id}_{counter}" in used_ids:
            counter += 1
        unique = f"{base_id}_{counter}"
        used_ids.add(unique)
        return unique
    
    def process(node_list: list[Node], parent: str | None, sort_start: int = 0):
        for idx, node in enumerate(node_list):
            if not node.name:
                # Skip nodes without names
                process(node.children, parent, sort_start)
                continue
            
            # Generate ID
            if node.href and node.href.startswith('/en/'):
                base_id = node.href.split('/en/')[-1].split('/')[0]
            else:
                base_id = slugify(node.name)
            
            if parent:
                base_id = f"{parent}__{base_id}"
            
            unique_id = make_unique_id(base_id)
            is_leaf = len(node.children) == 0 or node.href is not None
            
            rows.append({
                'id': unique_id,
                'parent_id': parent,
                'name': node.name,
                'icon': node.icon,
                'href': node.href,
                'sort_order': sort_start + idx,
                'is_leaf': is_leaf
            })
            
            # Process children
            if node.children and not node.href:
                process(node.children, unique_id, 0)
    
    process(nodes, parent_id)
    return rows


def escape_sql(val: str | None) -> str:
    """Escape string for SQL."""
    if val is None:
        return 'NULL'
    # Escape single quotes
    escaped = val.replace("'", "''")
    return f"'{escaped}'"


def generate_sql(rows: list[dict]) -> str:
    """Generate SQL INSERT statements."""
    lines = [
        "-- Auto-generated from nav.html",
        "-- Delete existing data",
        "DELETE FROM public.menu_items WHERE parent_id IS NULL;",
        "",
        "-- Insert all items",
    ]
    
    # Group by chunks of 100 for better performance
    chunk_size = 100
    for i in range(0, len(rows), chunk_size):
        chunk = rows[i:i + chunk_size]
        values = []
        for row in chunk:
            val = f"({escape_sql(row['id'])}, {escape_sql(row['parent_id'])}, {escape_sql(row['name'])}, {escape_sql(row['icon'])}, {escape_sql(row['href'])}, {row['sort_order']}, {str(row['is_leaf']).lower()})"
            values.append(val)
        
        sql = f"""INSERT INTO public.menu_items (id, parent_id, name, icon, href, sort_order, is_leaf) VALUES
{',\n'.join(values)};"""
        lines.append(sql)
        lines.append("")
    
    lines.append("-- Done!")
    lines.append(f"SELECT count(*) AS total_items FROM public.menu_items;")
    
    return '\n'.join(lines)


def main():
    nav_path = Path(__file__).parent / 'nav.html'
    
    if not nav_path.exists():
        print(f"ERROR: {nav_path} not found", file=__import__('sys').stderr)
        return
    
    html = nav_path.read_text(encoding='utf-8')
    print(f"Read {len(html)} bytes from nav.html", file=__import__('sys').stderr)
    
    roots = parse_nav_html(html)
    print(f"Parsed {len(roots)} root categories", file=__import__('sys').stderr)
    
    for root in roots:
        print(f"  - {root.name}: {len(root.children)} children", file=__import__('sys').stderr)
    
    rows = flatten_tree(roots)
    print(f"Flattened to {len(rows)} total items", file=__import__('sys').stderr)
    
    sql = generate_sql(rows)
    print(sql)


if __name__ == '__main__':
    main()
