"""Search the public Markdown notes. Run python3 coursemind/search.py D03 --show."""
import argparse
from pathlib import Path
import re
import unicodedata

NOTES = Path(__file__).resolve().parents[1] / "notes"
SECTION = re.compile(r"^## ([A-Z]\d{2})\s+(.+)$", re.M)


def normalize(text):
    return "".join(unicodedata.normalize("NFKC", text).casefold().split())


def sections():
    for path in sorted(NOTES.glob("[0-9][0-9]-*.md")):
        content = path.read_text(encoding="utf-8")
        for match in SECTION.finditer(content):
            body = content[match.end():].split("\n---\n", 1)[0].strip()
            yield path.name, *match.groups(), body


def main():
    parser = argparse.ArgumentParser(description="按实验编号或关键词查找中级微观经济学讲义。")
    parser.add_argument("query", help="实验编号或关键词，多个词用空格分开并用引号括起")
    parser.add_argument("--show", action="store_true", help="显示最相关一节，默认不含自测答案")
    parser.add_argument("--answers", action="store_true", help="配合 --show 展开自测答案")
    args = parser.parse_args()
    terms = [normalize(t) for t in args.query.split()]
    if not terms or (args.answers and not args.show):
        parser.error("请输入非空关键词。--answers 需要同时使用 --show。")
    if not NOTES.is_dir():
        parser.error("找不到 notes，请保留下载包中的原有目录结构。")
    hits = []
    try:
        for file, code, title, body in sections():
            key = code.lower()
            text = normalize(title + body)
            if not all(t == key or t in text for t in terms):
                continue
            score = sum(1000 if t == key else 100 * (t in normalize(title)) + min(text.count(t), 50)
                        for t in terms)
            hits.append((score, code, title, file, body))
    except (OSError, UnicodeError) as exc:
        parser.error("无法读取讲义，请检查文件和 UTF-8 编码。" + str(exc))
    if not hits:
        print("未找到匹配小节。请换用实验编号或较短的关键词。")
        return 1
    hits.sort(key=lambda hit: -hit[0])
    for _, code, title, file, body in hits[:1 if args.show else 5]:
        print(f"{code}  {title}  notes/{file}#{code.lower()}")
        if args.show:
            print(body if args.answers else body.split("<details>", 1)[0].rstrip())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
