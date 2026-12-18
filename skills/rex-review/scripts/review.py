import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

LUA = Path(__file__).with_name("code-review.lua")
MAC_REX = "/Applications/Rex.app/Contents/Helpers/Rex Server.rex/Contents/MacOS/rex"


def run(*args, cwd=None):
    return subprocess.check_output(args, cwd=cwd, text=True, env={
        **os.environ, "GIT_TERMINAL_PROMPT": "0", "GIT_LFS_SKIP_SMUDGE": "1"
    }).strip()


def parse_pr(value):
    match = re.fullmatch(r"(?:https://github\.com/)?([\w.-]+/[\w.-]+)(?:/pull/|#)([1-9]\d*)(?:/files)?/?(?:[?#].*)?", value)
    if not match or any(part in (".", "..") for part in match[1].split("/")):
        raise argparse.ArgumentTypeError("Expected a GitHub PR URL or owner/repo#123")
    return match.groups()


def prepare(repo, number, path, spec):
    data = json.loads(run("gh", "api", f"repos/{repo}/pulls/{number}"))
    base, head = data["base"]["sha"], data["head"]["sha"]
    if not all(re.fullmatch("[a-f0-9]{40}", sha) for sha in (base, head)):
        raise ValueError("Invalid commit SHA")
    run("git", "init", "-q", str(path))
    run("git", "remote", "add", "origin", f"https://github.com/{repo}.git", cwd=path)
    run("git", "config", "--local", "credential.helper", "", cwd=path)
    run("git", "config", "--local", "--add", "credential.helper", "!gh auth git-credential", cwd=path)
    run("git", "fetch", "-q", "--no-tags", "--filter=blob:none", "origin", base, head, cwd=path)
    run("git", "merge-base", base, head, cwd=path)
    run("git", "checkout", "-q", "--detach", head, cwd=path)
    return dict(repo=str(path), base=base, head=head, spec=spec if spec is not None else data.get("body") or "")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("prs", nargs="+", type=parse_pr)
    parser.add_argument("--concurrency", type=int, default=5)
    parser.add_argument("--roles", type=json.loads, default={})
    parser.add_argument("--spec")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--no-retry", action="store_true")
    args = parser.parse_args()
    if args.concurrency < 1 or not isinstance(args.roles, dict):
        parser.error("Expected positive concurrency and a JSON roles object")
    rex = os.getenv("REX_BINARY") or shutil.which("rex") or MAC_REX
    results, targets, indices = [], [], []
    with TemporaryDirectory(prefix="rex-review-") as temp:
        root = Path(temp).resolve()
        for index, (repo, number) in enumerate(dict.fromkeys(args.prs)):
            item = {"url": f"https://github.com/{repo}/pull/{number}"}
            results.append(item)
            try:
                target = prepare(repo, number, root / str(index), args.spec)
            except (subprocess.CalledProcessError, ValueError, KeyError) as error:
                item.update(status="failed", error=str(error))
                continue
            item.update(status="prepared", base=target["base"], head=target["head"])
            targets.append(target)
            indices.append(index)

        def review(batch):
            config = root / "targets.json"
            config.write_text(json.dumps(dict(midway=str(LUA.resolve().with_name("midway.sh")), targets=batch, concurrency=args.concurrency, roles=args.roles), ensure_ascii=False))
            return json.loads(run(rex, "do", str(LUA), "--args", "@" + str(config), "--json"))["results"]

        if targets and not args.dry_run:
            retries = []
            for index, target, result in zip(indices, targets, review(targets)):
                results[index].update(result)
                errors = " ".join([result.get("error", ""), *result.get("failures", [])])
                if not args.no_retry and "command or output error" in errors and not any(
                    reason in errors for reason in ("authentication", "rate limit")
                ):
                    retries.append((index, target))
            if retries:
                for (index, _), retry in zip(retries, review([target for _, target in retries])):
                    original = results[index]
                    rank = {"complete": 2, "partial": 1, "failed": 0}
                    best = retry if rank.get(retry["status"], 0) > rank.get(original["status"], 0) else original
                    results[index] = dict(best, url=original["url"], attempts=[original, retry])
        valid = {"prepared"} if args.dry_run else {"complete", "empty"}
        ok = all(item["status"] in valid for item in results)
        print(json.dumps(dict(ok=ok, results=results), ensure_ascii=False, indent=2))
        return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
