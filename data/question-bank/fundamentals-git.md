# TOPIC --- Git and Version Control
**topic_id:** `git-work`
**priority:** `Core`

## git-work-001 --- How do merge and rebase differ, and when must you not rebase?

**question_id:** `git-work-001`\
**topic_id:** `git-work`\
**difficulty:** `Intermediate`\
**question_type:** `Conceptual / Practical`

**Question**

How do merge and rebase differ, and when must you not rebase?

**Answer**

Both bring two lines of work together. **Merge** keeps history as it happened and adds a commit with two parents. **Rebase** copies your commits one by one on top of another base. The copies have new hashes, and the originals are abandoned.

**Real-world example** — the same feature branch integrated both ways.

```bash
# git merge --no-ff feature          # git rebase main  (run on feature)
*   Merge feature                    * feature 2'
|\                                   * feature 1'
| * feature 2                        * main 1
| * feature 1                        * base
* | main 1
|/
* base
```

| | Merge | Rebase |
|---|---|---|
| History | True, with branches | Linear, easy to read and bisect |
| Conflicts | Resolved once | Possibly once per commit |
| Existing commits | Untouched | Replaced by copies |

**The rule: do not rebase commits that other people have built on.** Their branch still contains the old copies. When they pull, both versions appear and the same conflicts return. On your own feature branch, rebasing before review is fine.

**After rebasing a pushed branch** use `git push --force-with-lease`, not `--force`. It refuses to overwrite commits on the remote that you have not fetched. Be aware that a background fetch by an IDE weakens this protection, because it updates your remote-tracking branch without you seeing the commits. Adding `--force-if-includes` closes that gap.

**A sensible team policy:** rebase your own branch to stay current, then squash-merge or merge the pull request into a protected `main`. Squash gives one commit per change and an easy revert, but loses the individual steps.

**Official documentation**

- [About Git rebase](https://docs.github.com/en/get-started/using-git/about-git-rebase)
- [About merge methods](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/about-merge-methods-on-github)

**Keywords:** `merge, rebase, force-with-lease, squash, linear history, fast-forward`

**Follow-ups:**

- What is a fast-forward merge?
- During a rebase, why do "ours" and "theirs" seem swapped?
- How would you split one large commit into three?

## git-work-002 --- What is the difference between git reset, git revert and git restore?

**question_id:** `git-work-002`\
**topic_id:** `git-work`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

What is the difference between git reset, git revert and git restore?

**Answer**

Think of three places: the **commit history** (where the branch points), the **index** (staged changes) and the **working tree** (your files).

| Command | Moves the branch | Index | Working tree | Safe on a shared branch? |
|---|---|---|---|---|
| `git reset --soft HEAD~1` | Yes | Kept | Kept | No |
| `git reset HEAD~1` (mixed, the default) | Yes | Reset | Kept | No |
| `git reset --hard HEAD~1` | Yes | Reset | **Overwritten** | No |
| `git revert <commit>` | Adds a new commit that undoes it | Updated | Updated | **Yes** |
| `git restore <file>` | No | Unchanged | File overwritten from the index | Local only |
| `git restore --staged <file>` | No | File unstaged | Kept | Local only |

**Real-world example** — the right tool for four everyday situations.

```bash
# 1. The last commit message is wrong, nothing pushed yet
git commit --amend -m "Validate the claim amount"

# 2. Turn my last three local commits into one
git reset --soft HEAD~3 && git commit -m "Add claim validation"

# 3. A bad commit is already on main and deployed
git revert 4f2a91c        # history stays intact, colleagues simply pull

# 4. Throw away my edits in one file
git restore src/ClaimService.cs
```

**The dangerous ones** are `reset --hard`, `restore` and `clean -fd`. Commits can be recovered through the reflog, but edits that were never staged or committed cannot. Run `git stash` first when in doubt.

**Official documentation**

- [git restore, reset and revert overview](https://learn.microsoft.com/en-us/azure/devops/repos/git/undo?view=azure-devops)

**Keywords:** `git reset, git revert, git restore, index, working tree, amend, stash`

**Follow-ups:**

- Why does reverting a merge commit need the -m option?
- What does git switch do that git checkout also did?
- How do you unstage only part of a file?

## git-work-003 --- You ran git reset --hard and lost two commits. How do you get them back?

**question_id:** `git-work-003`\
**topic_id:** `git-work`\
**difficulty:** `Intermediate`\
**question_type:** `Practical`

**Question**

You ran git reset --hard and lost two commits. How do you get them back?

**Answer**

Nothing is lost yet. `reset --hard` only moved the branch label. The commits are still in the object database, and the **reflog** records every position `HEAD` has had on this machine.

**Real-world example** — lose two commits and recover them.

```bash
$ git reset --hard HEAD~2
$ git log --format=%s -1
main 1

$ git reflog --format='%gd %gs' | head -2
HEAD@{0} reset: moving to HEAD~2
HEAD@{1} rebase (finish): returning to refs/heads/feature     # the position before the mistake

$ git reset --hard 'HEAD@{1}'
$ git log --format=%s -1
feature 2
```

The safer variant does not move anything: `git branch rescue 'HEAD@{1}'`, look at it, and then decide.

**The limits of the reflog:**

- It is **local**. It is not pushed, and a fresh clone does not have yours.
- Entries expire: by default after 90 days, or 30 days for commits that no branch can reach. After that, garbage collection may delete them.
- It only knows **commits**. Edits that were never committed or staged are gone. A file that was *staged* once still exists as a blob, and `git fsck --lost-found` can find it.

**Other rescues with the same idea:** a deleted branch (`git reflog`, then `git branch name <hash>`), a dropped stash (`git fsck --unreachable`), and a bad rebase (`git reset --hard ORIG_HEAD` immediately afterwards).

**When someone force-pushed over the team's work,** any colleague whose clone still has the old commits can push them back. The hosting service may also show the previous hash in its activity log.

**Official documentation**

- [Undo changes with Git](https://learn.microsoft.com/en-us/azure/devops/repos/git/undo?view=azure-devops)
- [Troubleshooting lost commits](https://docs.github.com/en/pull-requests/committing-changes-to-your-project/troubleshooting-commits)

**Keywords:** `reflog, lost commits, reset --hard, ORIG_HEAD, git fsck, recovery`

**Follow-ups:**

- Why can a colleague not use your reflog?
- How do branch protection rules prevent the force-push case?
- What does git gc do with unreachable commits?

## git-work-004 --- A bug appeared somewhere in the last 100 commits. How do you find the commit that caused it?

**question_id:** `git-work-004`\
**topic_id:** `git-work`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

A bug appeared somewhere in the last 100 commits. How do you find the commit that caused it?

**Answer**

Use `git bisect`, a binary search over history. You name one good and one bad commit, and Git checks out the middle one until a single commit remains. 100 commits need about 7 checks instead of 100.

**Real-world example** — automatic bisect in a test repository where commit 73 of 100 introduced the fault.

```bash
$ git bisect start HEAD HEAD~99                  # bad first, then good
Bisecting: 49 revisions left to test after this (roughly 6 steps)

$ git bisect run sh -c 'grep -q ok status.txt'   # exit code 0 = good, 1 to 124 = bad
Bisecting: 24 revisions left to test after this (roughly 5 steps)
Bisecting: 12 revisions left to test after this (roughly 4 steps)
Bisecting: 6 revisions left to test after this (roughly 3 steps)
Bisecting: 3 revisions left to test after this (roughly 2 steps)
Bisecting: 1 revision left to test after this (roughly 1 step)
Bisecting: 0 revisions left to test after this (roughly 0 steps)
69a9876cddc32a6c4cebd94dbcbddc18d1b7cc5d is the first bad commit

$ git bisect reset                               # return to where you started
```

For a .NET project, write a test that fails because of the bug and keep it **outside** the repository checkout, so that it exists at every step:

```bash
cat > /tmp/check.sh <<'SH'
dotnet build -v q || exit 125          # 125 = cannot test this commit, skip it
dotnet /tmp/Repro/bin/Repro.dll        # exits with 0 when the behaviour is right
SH
git bisect run sh /tmp/check.sh
```

**What makes bisect work:** small commits that all build, and a check with a reliable result. A flaky test sends the search in the wrong direction, so run it several times inside the script.

**Alternatives.** `git log -S"RetryCount" -- src/` finds commits that added or removed that text. `git blame -w -C file` shows who last changed each line, ignoring whitespace and code moved between files. Use blame to find the *reason* for a change, not a person to accuse.

**Official documentation**

- [Git in Azure Repos: review history](https://learn.microsoft.com/en-us/azure/devops/repos/git/review-history?view=azure-devops)

**Keywords:** `git bisect, binary search, regression, git blame, git log -S, exit code 125`

**Follow-ups:**

- Why does a squash-merge policy make bisect both easier and harder?
- How do you bisect a performance regression?
- What if the bug depends on a database migration?

## git-work-005 --- How does Git store data internally, and why are branches cheap?

**question_id:** `git-work-005`\
**topic_id:** `git-work`\
**difficulty:** `Senior`\
**question_type:** `Conceptual`

**Question**

How does Git store data internally, and why are branches cheap?

**Answer**

Git is a key-value store. The key is the hash of the content, and there are four object types:

- **blob**: the content of one file, without its name
- **tree**: a directory, listing names, modes and the hashes of blobs or other trees
- **commit**: one tree, the parent commits, author and message
- **tag**: an annotated tag that points to an object

A **branch** is a small file containing one commit hash. Creating one writes about 41 bytes, whatever the size of the repository. `HEAD` normally points to the current branch.

**Real-world example** — two identical files are stored once.

```bash
$ mkdir src && echo hello > src/a.txt && cp src/a.txt src/b.txt
$ git add . && git commit -qm one

$ git cat-file -p HEAD:src
100644 blob ce013625030ba8dba906f756967f9e9ca394464a    a.txt
100644 blob ce013625030ba8dba906f756967f9e9ca394464a    b.txt

$ printf 'blob 6\0hello\n' | sha1sum        # the hash is only: type, length, zero byte, content
ce013625030ba8dba906f756967f9e9ca394464a  -

$ git count-objects
4 objects, 16 kilobytes                     # 1 blob, 2 trees, 1 commit
```

**What follows from this design:**

- A commit is a **snapshot**, not a diff. Git computes diffs when you ask for them.
- Changing anything in an old commit changes its hash and the hash of every commit after it. That is why rewriting history affects everyone.
- Unchanged files and directories are shared between commits, so history is compact. Packfiles compress similar versions further.
- A large binary stays in history forever, even after it is deleted. Use Git LFS, or rewrite history with `git filter-repo`.
- **The same is true for a secret.** Deleting it in a new commit does not remove it from the old one. Rotate the secret first.

**Official documentation**

- [Removing sensitive data from a repository](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [About Git Large File Storage](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage)

**Keywords:** `blob, tree, commit object, SHA-1, snapshot, packfile, Git LFS`

**Follow-ups:**

- What is a detached HEAD, and is it dangerous?
- Why does renaming a file need no special object?
- How does a shallow clone speed up CI?

## git-work-006 --- Production needs an urgent fix, but main already contains unreleased work. What do you do?

**question_id:** `git-work-006`\
**topic_id:** `git-work`\
**difficulty:** `Senior`\
**question_type:** `Practical`

**Question**

Production needs an urgent fix, but main already contains unreleased work. What do you do?

**Answer**

Fix the version that is **running**, not the newest code.

1. Find the deployed commit. The build should stamp it into the application, for example through a tag or the informational version.
2. Branch from exactly that commit and make the smallest change, with a test.
3. Send it through the normal pipeline. Skipping tests under pressure causes the second incident.
4. Deploy and tag it.
5. **Bring the fix back to `main` the same day,** or the next release reintroduces the bug. This is the step that teams forget.

**Real-world example** — the commands for a hotfix on release 4.2.0.

```bash
git switch -c hotfix/4.2.1 v4.2.0          # start from what is in production
# edit, add a regression test
git commit -am "Reject negative refund amounts"
git tag -a v4.2.1 -m "Refund validation"
git push origin hotfix/4.2.1 v4.2.1        # the tag triggers the release pipeline

git switch main && git pull --ff-only
git cherry-pick -x v4.2.1                  # -x records the original hash in the message
git push origin HEAD:refs/heads/port-refund-fix     # then open a pull request
```

**The preferred direction.** If the bug also exists on `main`, many teams fix it there first and cherry-pick the commit *to* the release branch. That way a fix can never be missing from the next version.

**The trade-off of cherry-pick.** It copies the change into a new commit with a new hash. Git does not know that the two are related, so a later merge can show a conflict if one side was edited again.

**Avoiding the situation.** With trunk-based development and feature flags, unfinished work on `main` is switched off, so you can release `main` at any time and the hotfix is an ordinary release.

**Official documentation**

- [Trunk-based release flow at Microsoft](https://learn.microsoft.com/en-us/devops/develop/how-microsoft-develops-devops)
- [Azure Repos cherry-pick](https://learn.microsoft.com/en-us/azure/devops/repos/git/cherry-pick?view=azure-devops)

**Keywords:** `hotfix, cherry-pick, release branch, tag, trunk-based development, feature flag`

**Follow-ups:**

- How does the application know its own commit hash?
- What if the hotfix needs a database migration?
- How long should release branches live?

## git-work-incident-01 --- A feature vanishes after a reverted merge is merged again

**question_id:** `git-work-incident-01`\
**topic_id:** `git-work`\
**difficulty:** `Senior`\
**question_type:** `Scenario / Practical`

**Question**

A feature vanishes after a reverted merge is merged again

A merged feature broke production, so the merge was reverted with `-m 1`. The team fixed the feature branch by adding one commit and merged it again. The new commit arrived, but most of the feature is missing. Explain why and repair it.

```bash
$ git revert -m 1 <merge-commit>      # on main
# later, after one more fix commit on feature
$ git merge feature                   # succeeds, but only the fix commit's changes appear
```

**Answer**

**What happens.** A revert undoes the *content* but not the *history*. The original feature commits are still ancestors of `main`, so Git considers them already merged. The second merge brings in only commits that are not ancestors yet, which is the one fix. If there were no new commit at all, Git would answer `Already up to date.`

**Fix.** Revert the revert first. That restores the original content. Then merge the branch with the fix.

**Real-world example** — corrected fragment

```bash
$ git switch main
$ git revert --no-edit <revert-commit>      # recent Git names it: Reapply "Merge feature"
$ git merge feature                         # now adds the fix on top of the full feature
```

The alternative is to rebase the feature branch so its commits get new hashes (`git rebase --no-ff main`). It works, but it rewrites a branch that others may use.

**Regression check** — Reproduce it in a scratch repository. Merge a branch that adds file `g`, revert the merge and merge again: `g` is missing. Revert the revert: `g` is back. In the real repository, compare the result with the branch before pushing: `git diff feature main -- src/Feature` should show only the differences you expect.

**Watch for.** `-m 1` selects the first parent, the branch you merged *into*, as the version to return to. Choosing `-m 2` keeps the feature and removes the work from `main`.

**Official documentation**

- [Reverting a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/reverting-a-pull-request)

**Keywords:** `revert merge, git revert -m, already up to date, reapply, history versus content`

**Follow-ups:**

- How does a squash merge change this situation?
- Would a feature flag have avoided the revert?
