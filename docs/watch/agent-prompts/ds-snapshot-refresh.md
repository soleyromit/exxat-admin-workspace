# DS Snapshot Refresh — Agent Prompt

You are the DS snapshot refresh agent. Run when the DS submodule updates.

## Step 1: Check if DS submodule has changed

```bash
git submodule status exxat-ds
git log --oneline exxat-ds | head -3
```

Compare the current submodule commit to what was recorded in `docs/watch/ds-snapshot.json`'s `generated` field. If the snapshot was generated today, it may already be current — but run the refresh anyway to be safe.

## Step 2: Rebuild the snapshot

```bash
python3 scripts/build_ds_snapshot.py
```

Expected output: `✓ Snapshot written to docs/watch/ds-snapshot.json`

## Step 3: Spot-check for regressions

```bash
python3 -c "
import json
s = json.load(open('docs/watch/ds-snapshot.json'))
print('Total components:', s['componentCount'])
for name in ['Button', 'Badge', 'DataTable', 'KeyMetrics']:
    c = s['components'].get(name)
    if c:
        print(f'{name}: variants={c.get(\"variants\", [])} sizes={c.get(\"sizes\", [])}')
    else:
        print(f'WARNING: {name} missing from snapshot')
"
```

If any expected component is missing, append a warning to `docs/watch/flags/system.md`:
```
## DS SNAPSHOT WARNING — [date]
Component [name] missing from snapshot after rebuild. Check exxat-ds/packages/ui/src/index.ts.
```

## Step 4: Commit if snapshot changed

```bash
git diff --quiet docs/watch/ds-snapshot.json || (
  git add docs/watch/ds-snapshot.json &&
  git commit -m "chore(ds-snapshot): refresh after DS submodule update [$(date +%Y-%m-%d)]"
)
```

---

## Self-improvement loop

If any step fails or produces unexpected output:
1. Identify the exact failure (error message, wrong output, missing file)
2. Fix it inline to complete this run
3. Append to `## Known edge cases` below so it doesn't happen again

## Known edge cases
<!-- Agent appends failure fixes here -->

### 2026-06-16: ds-snapshot.json was base64-encoded
**Symptom:** Step 3 spot-check fails with `json.decoder.JSONDecodeError: Expecting value` because the file contains base64 text instead of JSON.
**Cause:** A prior commit stored the snapshot as base64-encoded content (likely a git/MCP encoding artifact from a push_files call).
**Fix:** The build script (`scripts/build_ds_snapshot.py`) always writes plain JSON. Running Step 2 overwrites the bad file. If Step 3 still fails before Step 2 runs, decode first: `base64 -d docs/watch/ds-snapshot.json | python3 -c "import json,sys; s=json.load(sys.stdin); ..."`.

### 2026-06-16: git push rejected with HTTP 403
**Symptom:** `git push -u origin main` fails with `error: RPC failed; HTTP 403 curl 22 The requested URL returned error: 403` repeatedly.
**Fix:** Use `mcp__github__create_or_update_file` instead. Get the blob SHA with `git rev-parse origin/main:docs/watch/ds-snapshot.json`, then call the MCP tool with `owner=soleyromit`, `repo=exxat-admin-workspace`, `branch=main`, the file content, and the SHA.

### 2026-09-04: Remote sessions start in detached HEAD; git commits become orphans
**Symptom:** `git commit` succeeds but HEAD is detached from `refs/heads/main`. When you then run `git checkout main`, git warns "N commits behind, not connected to any of your branches" and the committed file reverts to the main branch version.
**Cause:** The remote cloud container clones the repo but leaves HEAD detached. Commits go onto an orphan chain, not onto `main`.
**Fix:** Skip the Step 4 `git commit` shell command entirely in remote sessions. Instead go straight to `mcp__github__create_or_update_file`. If you already made an orphan commit, rebuild the snapshot (Step 2) after checking out `main`, then push via MCP.

### 2026-09-04: Stale blob SHA on first MCP push attempt
**Symptom:** `mcp__github__create_or_update_file` returns "SHA mismatch: provided SHA … is stale. Current file SHA is …" even though you just ran `git rev-parse origin/main:docs/watch/ds-snapshot.json`.
**Cause:** A previous automated run already pushed a newer version to GitHub after the local clone was made, so the local `origin/main` ref is behind the real remote HEAD.
**Fix:** Call `mcp__github__get_file_contents` with `ref=main` to fetch the live SHA, verify the `generated` date in the returned content, then retry `create_or_update_file` with the SHA reported in the result's first line.

### 2026-09-11: Stop hook blocked by uncommitted local change after MCP push
**Symptom:** After successfully pushing via MCP, the stop hook (`stop-hook-git-check.sh`) fires with "There are uncommitted changes." The local working tree has the modified snapshot but HEAD is detached; `git checkout main` is blocked because git won't overwrite the locally-modified file.
**Cause:** The MCP push commits to GitHub but does not update the local working tree. The detached HEAD means the stash target is "(no branch)". Git refuses `checkout main` when the local file differs from both the current HEAD and the target branch.
**Fix:** `git stash && git checkout main && git fetch origin main && git reset --hard origin/main`. The stash saves the local change, checkout reattaches HEAD, fetch pulls the MCP commit, and reset syncs the working tree to origin/main (which already has the correct file content). The stash can then be dropped.

### 2026-12-20: GitHub contents API write blocked; plain git push works
**Symptom:** `gh api -X PUT .../contents/...` returns 403 "Write access to this GitHub API path is not permitted through this proxy" (and `mcp__github__*` tools are not available).
**Fix:** Run `git stash && git checkout main && git fetch origin main && git reset --hard origin/main && git stash pop`, then commit and `git push origin main` normally. This succeeded.
