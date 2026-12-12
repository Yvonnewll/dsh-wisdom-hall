#!/usr/bin/env python3
"""Check a local path before distilling it into a Wisdom Hall master skill.

Read-only. It never copies or rewrites the target. It answers one question:
can this folder be imported as-is, or does it only contain source material
that still needs to be distilled?

Examples:
    python3 inspect_master_path.py ~/.masters/kant-perspective
    python3 inspect_master_path.py ~/.masters --json
    python3 inspect_master_path.py ~/.notes/kant.md
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
from pathlib import Path

MAX_FILES = 256
MAX_BUNDLE = 8 * 1024 * 1024
MAX_INVENTORY = 40
MAX_DEPTH = 8
ID_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
SUPPORTED_RE = re.compile(r"\.(md|markdown|txt|json|csv|ya?ml|jpe?g|png|webp|pdf)$", re.I)
DOC_RE = re.compile(r"\.(md|markdown|txt|json|csv|ya?ml|pdf)$", re.I)
TEXT_RE = re.compile(r"\.(md|markdown|txt)$", re.I)
NOISE_FILES = {".DS_Store", "Thumbs.db", ".gitignore", ".gitattributes", ".gitmodules"}
NOISE_DIRS = {".git", ".svn", ".hg", "node_modules", "__MACOSX", ".idea", ".vscode"}
BAD_CHARS_RE = re.compile(r'[\\:<>"|?*\x00-\x1f]')
RESERVED_RE = re.compile(r"^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)", re.I)


def human(size: int) -> str:
    if size < 1024:
        return f"{size} B"
    if size < 1024 * 1024:
        return f"{size / 1024:.1f} KB"
    return f"{size / 1024 / 1024:.1f} MB"


def expand(path: str) -> Path:
    text = os.path.expanduser(path.strip())
    return Path(text).resolve()


def read_head(path: Path, limit: int = 8192) -> str:
    try:
        with path.open("rb") as handle:
            raw = handle.read(limit)
    except OSError:
        return ""
    return raw.decode("utf-8", errors="replace")


def parse_skill(path: Path) -> tuple[str, str, str | None]:
    raw = read_head(path, 256 * 1024)
    if not raw.strip():
        return "", "", "SKILL.md 是空的"
    front = re.match(r"^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)", raw)
    if not front:
        return "", "", "SKILL.md 缺少 --- 包裹的 frontmatter"
    body = raw[front.end():].strip()

    def field(key: str) -> str:
        values = re.findall(rf"^{re.escape(key)}:[ \t]*(.*)$", front.group(1), re.M)
        if len(values) != 1:
            return ""
        value = values[0].strip()
        if re.fullmatch(r"[>|][+-]?", value):
            tail = front.group(1)[front.group(1).find(values[0]):]
            block = re.search(r"^(?:\r?\n[ \t]+[^\r\n]*)+", tail)
            return " ".join(block.group(0).split()) if block else ""
        return re.sub(r"^(['\"])(.*)\1$", r"\2", value)

    name = field("name")
    description = field("description")
    if not ID_RE.fullmatch(name):
        return name, description, "name 必须是 kebab-case（小写字母、数字、连字符）"
    if not description:
        return name, description, "description 不能为空"
    if not body:
        return name, description, "SKILL.md 必须有正文"
    invocable = field("user-invocable")
    if invocable and invocable.lower() not in {"true", "yes", "on", "1"}:
        return name, description, "user-invocable 不为 true，智囊团不会把它放进女娲入口"
    return name, description, None


def walk_bundle(root: Path) -> dict:
    """Inspect a directory as a plugin skill bundle without reading bodies."""
    result = {"files": [], "hidden": 0, "noise_skipped": 0, "errors": [], "warnings": []}
    references: list[str] = []
    skill_text = read_head(root / "SKILL.md", 256 * 1024)
    references = [
        (match.group(1) or match.group(2)).split("#")[0]
        for match in re.finditer(r"\]\(([^)\s]+)\)|`(references/[^\n`]+)`", skill_text)
    ]

    def walk(directory: Path, prefix: str, depth: int) -> None:
        if depth > 16:
            result["errors"].append("目录层级过深（超过 16 层）")
            return
        try:
            entries = sorted(os.scandir(directory), key=lambda item: item.name)
        except OSError:
            result["errors"].append(f"无法读取目录：{prefix or '.'}")
            return
        for entry in entries:
            if entry.name in NOISE_FILES:
                result["noise_skipped"] += 1
                continue
            rel = f"{prefix}{entry.name}"
            if rel == "SKILL.md":
                continue
            if entry.is_symlink():
                result["errors"].append(f"包含符号链接：{rel}")
                continue
            if entry.name.startswith("."):
                result["hidden"] += 1
            if entry.is_dir(follow_symlinks=False):
                if entry.name in NOISE_DIRS:
                    result["noise_skipped"] += 1
                    continue
                walk(Path(entry.path), f"{rel}/", depth + 1)
                continue
            if not entry.is_file(follow_symlinks=False):
                result["errors"].append(f"包含特殊文件：{rel}")
                continue
            if rel.startswith(" "):
                result["errors"].append(f"文件名以空格开头：{rel}")
            if rel.endswith((".", " ")):
                result["errors"].append(f"文件名以点或空格结尾：{rel}")
            if BAD_CHARS_RE.search(rel):
                result["errors"].append(f"包含不支持的字符：{rel}")
            parts = rel.split("/")
            if any(RESERVED_RE.match(part) for part in parts):
                result["errors"].append(f"包含系统保留名：{rel}")
            if re.search(r"(^|/)scripts/", rel, re.I):
                result["errors"].append(f"包含脚本目录（插件不收）：{rel}")
            if rel.lower() in {"manifest.json", "avatar.jpg"}:
                result["errors"].append(f"包含插件保留文件：{rel}")
            if not SUPPORTED_RE.search(rel) and not re.search(r"(^|/)(licen[cs]e|copying|notice)$", rel, re.I):
                result["errors"].append(f"不支持的文件类型：{rel}")
            result["files"].append((rel, entry.stat(follow_symlinks=False).st_size))

    walk(root, "", 0)
    total = sum(size for _, size in result["files"])
    if len(result["files"]) + 1 > MAX_FILES:
        result["errors"].append(f"文件超过 {MAX_FILES} 个（当前 {len(result['files']) + 1} 个）")
    if total > MAX_BUNDLE:
        result["errors"].append(f"包体超过 8 MB（当前 {human(total)}）")
    names = {rel for rel, _ in result["files"]}
    names.add("SKILL.md")
    for ref in references:
        if not ref or re.match(r"^(?:https?:|mailto:)", ref, re.I):
            continue
        if re.match(r"^(?:[A-Za-z]:|[~/$\\])", ref) or ".." in ref.split("/"):
            result["warnings"].append(f"引用指向 Skill 目录之外：{ref}")
        else:
            relative = ref.removeprefix("./").rstrip("/")
            if relative not in names and not any(name.startswith(relative + "/") for name in names):
                result["warnings"].append(f"包内找不到引用：{ref}")
    result["total"] = total
    return result


def immediate_skills(root: Path) -> list[Path]:
    found: list[Path] = []
    try:
        entries = sorted(os.scandir(root), key=lambda item: item.name)
    except OSError:
        return found
    for entry in entries:
        if entry.name in NOISE_DIRS or entry.is_symlink() or not entry.is_dir(follow_symlinks=False):
            continue
        candidate = Path(entry.path) / "SKILL.md"
        if candidate.is_file() and not candidate.is_symlink():
            found.append(Path(entry.path))
    return found


def inventory(root: Path, reason: str) -> dict:
    sources: list[dict] = []
    hidden = 1 if root.name.startswith(".") else 0
    truncated = False

    def add(path: Path, rel: str) -> None:
        nonlocal truncated
        if len(sources) >= MAX_INVENTORY:
            truncated = True
            return
        try:
            size = path.stat().st_size
        except OSError:
            return
        item = {"path": str(path), "relative": rel, "bytes": size}
        if TEXT_RE.search(path.name):
            match = re.search(r"^#\s+(.{1,80})", read_head(path, 4096), re.M)
            if match:
                item["title"] = match.group(1).strip()
        sources.append(item)

    def walk(directory: Path, prefix: str, depth: int) -> None:
        nonlocal hidden, truncated
        if depth > MAX_DEPTH or len(sources) >= MAX_INVENTORY:
            truncated = True
            return
        try:
            entries = sorted(os.scandir(directory), key=lambda item: item.name)
        except OSError:
            return
        for entry in entries:
            if entry.name in NOISE_FILES:
                continue
            rel = f"{prefix}{entry.name}"
            if entry.name.startswith("."):
                hidden += 1
            if entry.is_symlink():
                continue
            if entry.is_dir(follow_symlinks=False):
                if entry.name in NOISE_DIRS:
                    continue
                walk(Path(entry.path), f"{rel}/", depth + 1)
                continue
            if entry.is_file(follow_symlinks=False):
                if DOC_RE.search(entry.name) or re.search(r"\.(png|jpe?g|webp)$", entry.name, re.I):
                    add(Path(entry.path), rel)

    walk(root, "", 0)
    sources.sort(key=lambda item: (not TEXT_RE.search(item["path"]), -item["bytes"], item["relative"]))
    return {
        "verdict": "needs-distillation" if sources else "empty",
        "path": str(root),
        "reason": reason,
        "hidden_count": hidden,
        "sources": sources,
        "truncated": truncated,
    }


def probe(target: Path) -> dict:
    if not target.exists():
        return {"verdict": "missing", "path": str(target), "reason": "路径不存在或不可读"}
    if target.is_file() and target.suffix.lower() == ".zip":
        return {"verdict": "zip", "path": str(target), "reason": "这是 ZIP 包，插件可以解包预览；本脚本不拆包。"}
    if target.is_file() and target.name != "SKILL.md":
        size = target.stat().st_size
        item = {"path": str(target), "relative": target.name, "bytes": size}
        if TEXT_RE.search(target.name):
            match = re.search(r"^#\s+(.{1,80})", read_head(target, 4096), re.M)
            if match:
                item["title"] = match.group(1).strip()
        return {
            "verdict": "needs-distillation",
            "path": str(target),
            "reason": "这是一个资料文件，不是可直接安装的 Skill。",
            "hidden_count": 1 if any(part.startswith(".") for part in target.parts) else 0,
            "sources": [item],
            "truncated": False,
        }
    root = target.parent if target.is_file() else target
    if target.is_file():
        skill_md = target
    else:
        skill_md = root / "SKILL.md"
        if not skill_md.is_file():
            nested = immediate_skills(root)
            if len(nested) == 1:
                return probe(nested[0]) | {"note": "父目录下发现唯一 Skill，已定位到该子目录"}
            if len(nested) > 1:
                return {
                    "verdict": "multiple",
                    "path": str(root),
                    "reason": "这个目录下有多个 SKILL.md，请指定其中一个。",
                    "candidates": [str(item) for item in nested],
                }
            return inventory(root, "目录里没有 SKILL.md，不能直接导入。")
    name, description, error = parse_skill(skill_md)
    if error:
        return {"verdict": "fix-required", "path": str(root), "reason": error}
    bundle = walk_bundle(root)
    if bundle["errors"]:
        return {
            "verdict": "fix-required",
            "path": str(root),
            "reason": "；".join(dict.fromkeys(bundle["errors"])[:6]),
            "skill": name,
        }
    if bundle["warnings"]:
        return {
            "verdict": "direct-import",
            "path": str(root),
            "skill": name,
            "description": description,
            "files": len(bundle["files"]) + 1,
            "hidden": bundle["hidden"],
            "bytes": bundle["total"],
            "warnings": bundle["warnings"][:8],
        }
    return {
        "verdict": "direct-import",
        "path": str(root),
        "skill": name,
        "description": description,
        "files": len(bundle["files"]) + 1,
        "hidden": bundle["hidden"],
        "bytes": bundle["total"],
    }


def render(data: dict) -> str:
    verdict = data["verdict"]
    path = data.get("path", "")
    if verdict == "direct-import":
        lines = [
            "结论：可直接导入",
            f"Skill：{data.get('skill', '')}",
            f"路径：{path}",
            f"说明：{data.get('description', '').strip()[:120]}",
            f"文件：{data.get('files', 0)} 个（隐藏 {data.get('hidden', 0)} 个），共 {human(data.get('bytes', 0))}",
        ]
        for warning in data.get("warnings", []):
            lines.append(f"提示：{warning}")
        lines.append("下一步：把同一路径发回智囊团的女娲对话，插件会打开复用预览；不用再蒸馏。")
        return "\n".join(lines)
    if verdict == "needs-distillation":
        lines = [
            "结论：需要提炼（没有可安装的 SKILL.md）",
            f"路径：{path}",
            f"原因：{data.get('reason', '')}",
        ]
        sources = data.get("sources", [])
        if sources:
            lines.append(f"素材：{len(sources)} 份（隐藏 {data.get('hidden_count', 0)} 份）")
            absolute_root = str(Path(path).parent if Path(path).is_file() else Path(path))
            lines.append(f"素材根目录：{absolute_root}")
            for item in sources:
                bits = [f"- {item['relative']}", human(item["bytes"])]
                if item.get("title"):
                    bits.append(f"标题：{item['title']}")
                lines.append(" · ".join(bits))
            if data.get("truncated"):
                lines.append("（只列了前 40 份，其余请按目录继续查看）")
            lines.append("下一步：把上面的文件当作本地一手素材，按女娲流程提炼；不要当 Skill 安装。")
        else:
            lines.append("下一步：确认路径里是否有 .md / .txt / .pdf 等资料。")
        return "\n".join(lines)
    if verdict == "zip":
        return "\n".join([
            "结论：这是 ZIP 包，交给插件解包检查",
            f"路径：{path}",
            "下一步：把同一路径发回智囊团的女娲对话，插件会解包并打开复用预览；本脚本不拆包。",
        ])
    if verdict == "fix-required":
        return "\n".join([
            "结论：有 SKILL.md，但暂时不能直接导入",
            f"路径：{path}",
            f"原因：{data.get('reason', '')}",
            "下一步：请用户先修好上面的问题，再发同一路径检查。",
        ])
    if verdict == "multiple":
        lines = [
            "结论：这个目录里有多个 Skill，不能整包导入",
            f"路径：{path}",
            f"原因：{data.get('reason', '')}",
            "候选：",
        ]
        lines.extend(f"- {item}" for item in data.get("candidates", []))
        lines.append("下一步：请用户指定其中一个目录。")
        return "\n".join(lines)
    if verdict == "empty":
        return "\n".join([
            "结论：没有可读的资料",
            f"路径：{path}",
            f"原因：{data.get('reason', '')}",
            "下一步：请用户核对路径，或补充 Skill / 人设 / 笔记文件。",
        ])
    return f"结论：{data.get('reason', '无法读取这个路径')}\n路径：{path}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Inspect a local master skill path.")
    parser.add_argument("path", help="Skill 文件夹、SKILL.md、人设文件或资料目录")
    parser.add_argument("--json", action="store_true", help="输出完整 JSON")
    args = parser.parse_args()
    target = expand(args.path)
    if not target.exists():
        data = {"verdict": "missing", "path": str(target), "reason": "路径不存在或不可读"}
    else:
        try:
            data = probe(target)
        except OSError as error:
            data = {"verdict": "missing", "path": str(target), "reason": f"读取失败：{error}"}
    print(json.dumps(data, ensure_ascii=False, indent=2) if args.json else render(data))
    return 0 if data["verdict"] != "missing" else 2


if __name__ == "__main__":
    sys.exit(main())
