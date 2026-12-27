# -*- coding: utf-8 -*-
"""Merge every collected image source into the standalone gallery dataset."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / 'data'


def load(name):
    return json.loads((DATA / name).read_text(encoding='utf-8'))


CHAR_IP = {
    'glm': 'GLM', 'gpt': 'GPT', 'deepseek': 'DeepSeek', 'qwen': 'Qwen',
    'kimi': 'Kimi', 'doubao': '豆包', 'minimax': 'MiniMax', 'grok': 'Grok',
    'gemini': 'Gemini', 'gemma': 'Gemma', 'claude': 'Claude', 'mistral': 'Mistral',
    'llama': 'Llama', 'perplexity': 'Perplexity', 'rwkv': 'RWKV', 'hunyuan': '混元',
    'github': 'GitHub', 'gitlab': 'GitLab', 'gitee': 'Gitee', 'novelai': 'NovelAI',
    'huggingface': 'Hugging Face', 'zcode': 'Zcode', 'opencode': 'OpenCode',
    'mimo': 'MiMo', 'stepfun': 'StepFun', 'wenxin': '文心', 'muse': 'Muse',
    'suno': 'Suno', 'github-copilot': 'GitHub Copilot', 'ms-copilot': 'Microsoft Copilot',
    'lobehub': 'LobeHub', 'jev': 'JEV',
}

SUPP_IP = {
    'muse': 'Muse', 'five-dragons': '龙娘', 'metal-dragons': '龙娘',
    'suno': 'Suno', 'halloween-glm': 'GLM', 'halloween-kimi': 'Kimi',
    'github-copilot': 'GitHub Copilot', 'ms-copilot': 'Microsoft Copilot',
    'lobehub': 'LobeHub', 'jev': 'JEV', 'halloween-deepseek': 'DeepSeek',
    'deepseek-v41flash': 'DeepSeek',
}

IP_ORDER = [
    'MiniMax', 'DeepSeek', 'GPT', 'Claude', 'Gemini', '豆包', 'Qwen', 'Grok',
    'Kimi', 'GLM', '文心', 'Llama', 'GitHub', 'Microsoft Copilot', 'GitHub Copilot',
    'Codex', '混元', 'Perplexity', 'Suno', 'Hugging Face', 'Mistral', 'Gemma',
    'GitLab', 'Gitee', 'NovelAI', 'MiMo', 'StepFun', 'OpenCode', 'LobeHub',
    'RWKV', 'Zcode', 'Muse', 'JEV', 'Image 2', '龙娘', '尹紫鹭',
]


def clean(text):
    text = re.sub(r'\s+', ' ', str(text or '')).strip()
    return text


def primary_creator(credit, kind, source):
    credit = clean(credit)
    if 'GenderSwapAI' in credit:
        return 'GenderSwapAI'
    if '甶丶' in credit:
        return '甶丶'
    if 'HLgangban' in credit:
        return 'HLgangban'
    if '待核实' in credit:
        return '待核实'
    if '上善无形' in credit and 'ZipZipPipe' not in credit:
        return '上善无形'
    if 'ZipZipPipe' in credit:
        return 'ZipZipPipe'
    if kind == '梗鲸图库':
        return '梗鲸'
    if 'genderswapai.com' in clean(source):
        return 'GenderSwapAI'
    if kind in ('角色主作品', 'OPUS 补遗'):
        return 'ZipZipPipe'
    return '其他'


def character_name(ip):
    ip = clean(ip)
    return ip if ip.endswith('娘') else f'{ip}娘'


def add(items, seen, row):
    image = row.get('image') or row.get('thumb')
    if not image or image in seen:
        return
    seen.add(image)
    row['image'] = image
    row['thumb'] = row.get('thumb') or image
    row['download'] = row.get('download') or image
    row['title'] = clean(row.get('title')) or '未命名作品'
    row['search'] = clean(row.get('search'))[:700]
    items.append(row)


def main():
    chars = load('characters.json')
    supplements = load('supplement.json')
    aigengtu = load('aigengtu_gallery.json')
    genderswap = load('genderswap_gallery.json')
    creators = load('creators.json')
    comics = load('comics.json')

    # Legacy IDs count the linked originals. Keep local variants out of that count.
    items, variants, seen = [], [], set()

    def creator_ip(label):
        label = clean(label)
        if '尹紫鹭' in label:
            return '尹紫鹭'
        if 'GPT' in label or '白龙' in label:
            return 'GPT'
        if 'GLM' in label:
            return 'GLM'
        if '千问' in label:
            return 'Qwen'
        if 'DeepSeek' in label or '大肥鱼' in label or '鲸鱼' in label or '溟月' in label:
            return 'DeepSeek'
        return '其他'

    for char in chars:
        ip = CHAR_IP.get(char['id'], char.get('en') or char.get('name'))
        for work in char.get('works', []):
            credit = clean(work.get('credit'))
            # An explicit empty source means this work has no public post.
            source = work.get('source', char.get('source', ''))
            creator = work.get('creator') or primary_creator(credit, '角色主作品', source)
            form = char.get('forms', {}).get(work.get('form'))
            design = form or char
            kind = work.get('kind', '角色主作品')
            credit = credit or creator
            source_verified = work.get('sourceVerified') if 'sourceVerified' in work else char.get('sourceVerified', True)
            add(variants if form and not source else items, seen, {
                'id': f"char-{char['id']}-{work.get('slug') or len(items)}",
                'ip': ip,
                'kind': kind,
                'name': char.get('name', ''),
                'title': work.get('title', ''),
                'desc': (work.get('design') or design.get('design')) if form else char.get('one', ''),
                'image': work.get('image') or char.get('cover'),
                'thumb': work.get('thumb') or work.get('image') or char.get('cover'),
                **({'views': work['views']} if work.get('views') else {}),
                **({'creatorUrl': work['creatorUrl']} if work.get('creatorUrl') else {}),
                **({
                    'form': form['name'] if form else char.get('initialLabel', '初设'),
                    'origin': work.get('origin', ''),
                    'profileUrl': f"index.html#char-{char['id']}/{work['slug']}",
                } if char.get('forms') and work.get('slug') else {}),
                'download': work.get('download') or work.get('image') or char.get('cover'),
                'source': source,
                'sourceVerified': bool(source_verified),
                'credit': credit,
                'creator': creator,
                'license': work.get('license', ''),
                'width': work.get('width', 0),
                'height': work.get('height', 0),
                'search': ' '.join([
                    char.get('name', ''), char.get('en', ''), char.get('brand', ''),
                    design.get('subtitle', ''), '' if form else char.get('one', ''),
                    ' '.join(design.get('tags', []) or []),
                    work.get('title', ''), work.get('summary', ''),
                    work.get('origin', ''), work.get('label', ''),
                    work.get('designNote', ''), design.get('designer', ''),
                    credit, creator, source,
                ]),
            })

    for key, sup in supplements.items():
        ip = SUPP_IP.get(key, sup.get('display') or key)
        add(items, seen, {
            'id': f'supp-{key}',
            'ip': ip,
            'kind': 'OPUS 补遗',
            'name': character_name(ip),
            'title': sup.get('display') or sup.get('title') or key,
            'desc': sup.get('description', ''),
            'image': sup.get('image'),
            'download': sup.get('download') or sup.get('image'),
            'source': sup.get('source', ''),
            'sourceVerified': True,
            'credit': 'ZipZipPipe',
            'creator': 'ZipZipPipe',
            'license': '未标注 / 以原帖为准',
            'width': sup.get('width', 0),
            'height': sup.get('height', 0),
            'search': ' '.join([
                sup.get('kind', ''), sup.get('display', ''), sup.get('title', ''),
                sup.get('description', ''), 'ZipZipPipe',
            ]),
        })

    for creator in creators:
        for shot in creator.get('images', []):
            label = clean(shot.get('label'))
            add(items, seen, {
                'id': f"creator-{creator.get('slug', '')}-{len(items)}",
                'ip': creator_ip(label),
                'kind': '共创作品',
                'name': '尹紫鹭' if '尹紫鹭' in label else character_name(creator_ip(label)),
                'title': label,
                'desc': clean(creator.get('role', '')),
                'image': shot.get('src') or shot.get('image'),
                'download': shot.get('download') or shot.get('src') or shot.get('image'),
                'source': shot.get('source', ''),
                'sourceVerified': bool(shot.get('sourceVerified', True)),
                'credit': creator.get('name', ''),
                'creator': creator.get('name', ''),
                'license': '未标注 / 以原帖为准',
                'search': ' '.join([label, creator.get('name', ''), creator.get('role', ''), creator.get('persona', '')]),
            })

    for item in aigengtu:
        category = clean(item.get('category')).replace('娘', '')
        add(items, seen, {
            'id': f"meme-{item.get('stem')}",
            'ip': category or '其他',
            'kind': '梗鲸图库',
            'name': character_name(category or '其他'),
            'title': clean(item.get('title')),
            'desc': f"梗鲸图库 #{item.get('stem')}",
            'image': item.get('image'),
            'download': item.get('download') or item.get('image'),
            'source': item.get('source', ''),
            'sourceVerified': bool(item.get('sourceVerified', False)),
            'credit': '梗鲸 / 原作者',
            'creator': '梗鲸',
            'license': '未标注 / 以原帖为准',
            'width': item.get('width', 0),
            'height': item.get('height', 0),
            'search': f"{category} {item.get('title', '')} 梗图 表情包 梗鲸 原作者",
        })

    for item in genderswap:
        category = clean(item.get('categoryName')) or '其他'
        category = category.replace('Seed / 豆包', '豆包')
        credit = clean(item.get('credit'))
        source = item.get('source', '')
        creator = primary_creator(credit, '三视图', source)
        credit = credit or creator
        add(items, seen, {
            'id': f"turn-{item.get('id')}",
            'ip': category,
            'kind': '三视图',
            'name': character_name(category),
            'title': clean(item.get('title')),
            'desc': clean(item.get('kind') or '角色三视图'),
            'image': item.get('image'),
            'download': item.get('download') or item.get('image'),
            'source': source,
            'sourceVerified': bool(item.get('sourceVerified', True)),
            'credit': credit,
            'creator': creator,
            'license': item.get('license', ''),
            'licenseUrl': item.get('licenseUrl', ''),
            'width': item.get('width', 0),
            'height': item.get('height', 0),
            'search': ' '.join([
                category, item.get('title', ''), item.get('credit', ''),
                item.get('kind', ''), '三视图 设定稿', credit, creator, source,
            ]),
        })

    items.extend(variants)
    for comic in comics:
        add(items, seen, comic)
    rank = {ip: i for i, ip in enumerate(IP_ORDER)}
    items.sort(key=lambda x: (rank.get(x['ip'], 999), IP_ORDER and x['ip'], x['kind'], x['title']))

    output = 'window.GALLERY_ITEMS = ' + json.dumps(items, ensure_ascii=False, separators=(',', ':')) + ';\n'
    (ROOT / 'gallery-data.js').write_text(output, encoding='utf-8')
    source_count = sum(len(c.get('works', [])) for c in chars) + len(supplements) + len(aigengtu) + len(genderswap) + len(comics) + sum(len(c.get('images', [])) for c in creators)
    print(f'gallery items: {len(items)} (deduped from {source_count})')
    print('ips:', ', '.join(f'{ip}:{sum(1 for x in items if x["ip"] == ip)}' for ip in sorted({x['ip'] for x in items}, key=lambda ip: rank.get(ip, 999))))


if __name__ == '__main__':
    main()
