import re

with open('scripts/nav.html', 'r', encoding='utf-8') as f:
    html = f.read()

h3_count = len(re.findall(r'<h3[^>]*>', html))
h4_count = len(re.findall(r'<h4[^>]*>', html))
li_count = len(re.findall(r'<li[^>]*>', html))
href_count = len(re.findall(r'href="/en/', html))

print(f"Total <h3>: {h3_count}")
print(f"Total <h4>: {h4_count}")
print(f"Total <li>: {li_count}")
print(f"Total href=/en/: {href_count}")
print(f"\nTotal nomes (h3+h4): {h3_count + h4_count}")
