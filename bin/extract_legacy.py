#!/usr/bin/env python3
"""Extrait articles, pages, avis et communes du dump MySQL legacy vers data/legacy/*.json."""
import json, re, sys, html, unicodedata, os

SRC = '/Users/thomasjarrossay/TJY HQ/qualitydiag.sql'
OUT = '/Users/thomasjarrossay/TJY HQ/QualityDiag/data/legacy'
WANTED = {'actualites', 'text', 'livredor', 'communes', 'contact'}

ESC = {'n': '\n', 'r': '\r', 't': '\t', '0': '\0', 'b': '\b', 'Z': '\x1a'}


def parse_values(s, i):
    """Parse la liste de tuples SQL à partir de s[i] jusqu'au ';' final."""
    rows, n = [], len(s)
    while i < n:
        while s[i] in ' \r\n,':
            i += 1
        if s[i] == ';':
            return rows, i + 1
        assert s[i] == '(', s[i:i + 40]
        i += 1
        row = []
        while True:
            while s[i] == ' ':
                i += 1
            c = s[i]
            if c == "'":
                i += 1
                buf = []
                while True:
                    c = s[i]
                    if c == '\\':
                        d = s[i + 1]
                        buf.append(ESC.get(d, d))
                        i += 2
                    elif c == "'":
                        if s[i + 1] == "'":
                            buf.append("'")
                            i += 2
                        else:
                            i += 1
                            break
                    else:
                        buf.append(c)
                        i += 1
                row.append(''.join(buf))
            else:
                j = i
                while s[j] not in ',)':
                    j += 1
                tok = s[i:j].strip()
                row.append(None if tok.upper() == 'NULL' else (float(tok) if '.' in tok else int(tok)))
                i = j
            if s[i] == ',':
                i += 1
                continue
            assert s[i] == ')'
            i += 1
            break
        rows.append(row)
    return rows, i


def slugify(t):
    t = unicodedata.normalize('NFKD', html.unescape(t)).encode('ascii', 'ignore').decode()
    t = re.sub(r'[^a-zA-Z0-9]+', '-', t).strip('-').lower()
    return t[:120].strip('-')


def main():
    s = open(SRC, encoding='utf8').read()
    data = {}
    for m in re.finditer(r"INSERT INTO `(\w+)` \(([^)]*)\) VALUES\r?\n", s):
        t = m.group(1)
        if t not in WANTED:
            continue
        cols = [c.strip('` ') for c in m.group(2).split(',')]
        rows, _ = parse_values(s, m.end())
        data.setdefault(t, []).extend(dict(zip(cols, r)) for r in rows)

    os.makedirs(OUT, exist_ok=True)
    img = re.compile(r'(?:https?:)?//(?:www\.)?qualitydiag\.fr(/userfiles/)|(?<=["\'(])(/userfiles/)')

    def fix(h):
        return re.sub(r'https?://(?:www\.)?qualitydiag\.fr/userfiles/', '/userfiles/', h)

    def first_img(h):
        m = re.search(r'src=\\?"(/userfiles/[^"\\]+)', h)
        return m.group(1) if m else None

    used = set()
    arts = []
    for r in data.get('actualites', []):
        body = fix(r['contenu'])
        slug = slugify(r['titre'])
        if slug in used:
            slug = f"{slug}-{r['actualitesid']}"
        used.add(slug)
        cover = (r['imgbandeau'] or None)
        if cover:
            cover = '/userfiles/imgbandeau/' + cover.lstrip('/') if not cover.startswith('/') else cover
        arts.append({'legacyId': r['actualitesid'], 'slug': slug, 'title': r['titre'], 'body': body,
                     'cover': cover or first_img(body), 'publishedAt': r['date'], 'published': bool(r['visible'])})
    pages = [{'legacyId': r['textid'], 'slug': slugify(r['titre']), 'title': r['titre'], 'body': fix(r['code']),
              'metaDescription': r['metadescription'] or None, 'menu': r['menu'], 'typediag': r['typediag']}
             for r in data.get('text', [])]
    seen_communes = set()
    communes = []
    for r in data.get('communes', []):
        slug = slugify(f"{r['commune']}-{r['cp']}")
        if slug in seen_communes:
            continue
        seen_communes.add(slug)
        communes.append({'legacyId': r['communesid'], 'slug': slug, 'name': r['commune'],
                         'postalCode': r['cp'], 'description': fix(r['description']), 'lat': r['lat'], 'lng': r['lng'],
                         'metaDescription': r['metadescription'] or None})
    contacts = {r['contactid']: r for r in data.get('contact', [])}
    reviews = []
    for r in data.get('livredor', []):
        c = contacts.get(r['contactid'], {})
        name = (c.get('prenom') or '').strip()
        last = (c.get('nom') or '').strip()
        author = (name + ' ' + (last[:1] + '.' if last else '')).strip() or 'Client'
        reviews.append({'legacyId': r['livredorid'], 'author': author, 'rating': int(r['note']),
                        'comment': ' '.join(r['contenu'].split()), 'date': r['date'][:10]})

    for name, obj in (('articles', arts), ('pages', pages), ('communes', communes), ('reviews', reviews)):
        with open(f'{OUT}/{name}.json', 'w', encoding='utf8') as f:
            json.dump(obj, f, ensure_ascii=False, indent=1)
        print(name, len(obj))


main()
