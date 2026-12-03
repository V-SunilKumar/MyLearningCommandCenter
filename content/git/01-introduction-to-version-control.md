# Introduction to Version Control

## Learning objectives

By the end of this topic, you should be able to:
- Explain and apply **Version control purpose and history** in a controlled repository.
- Explain and apply **Manual backups versus version control** in a controlled repository.
- Explain and apply **Centralized and distributed version control** in a controlled repository.
- Explain and apply **Versioning source code, SQL and infrastructure** in a controlled repository.

## Core concepts

Introduction to Version Control is part of the Git workflow used to manage change safely and make repository history understandable. Treat Git operations as state transitions: identify the current repository state, choose the smallest command that achieves the goal, inspect the result, and validate before sharing changes.

### Version control purpose and history

Understand the purpose, the state Git reads or changes, and the evidence that confirms the operation succeeded. A Git repository contains a working tree, an index, references and an object database. The same command can have different consequences depending on the current branch, staged content and whether commits have been shared.

### Manual backups versus version control

For production work, separate preparation from execution. Review the intended file paths, identify whether the operation is local or remote, and confirm whether it rewrites history or removes data. Prefer reversible operations when collaborating with others. Record the expected state before executing a change.

### Centralized and distributed version control

Use a disposable practice repository first. Record the initial state, execute one operation, then compare the resulting state with the expected state. This makes the command's effect explicit and provides a repeatable validation method.

### Versioning source code, SQL and infrastructure

If the result differs from expectation, stop before issuing another mutating command. Capture `git status`, inspect `git diff` and `git reflog` where applicable, and identify whether the change is only local or already shared. Do not use `--hard`, `clean -fdx` or force-push as generic repair commands.

## Command walkthrough

```bash
git status --short --branch
```

Before using the command in a real repository:

1. Run `git status --short --branch` and confirm the current branch.
2. Inspect the target path, commit or remote reference.
3. Execute the command in a disposable lab or reviewed working tree.
4. Re-run `git status`, `git diff` or `git log` to validate the result.

### Useful inspection commands

```bash
git status --short --branch
git diff
git diff --staged
git log --oneline --decorate --graph -10
```

## DBA and cloud engineering scenario

A database or infrastructure repository may contain SQL migrations, deployment scripts, configuration, runbooks and infrastructure-as-code. Keep related changes reviewable, avoid committing credentials or environment-specific secrets, and preserve a traceable link between a change request, reviewed commit and deployed release. For database changes, document ordering, pre-checks, post-checks and rollback limitations.

## Operational checklist

- [ ] Confirm repository, branch and working-tree state.
- [ ] Review the exact files or references affected.
- [ ] Understand whether the command changes local state, shared history or a remote.
- [ ] Execute and inspect the result.
- [ ] Run relevant tests or validation.
- [ ] Record the change in a clear commit or operational note.

## Hands-on exercise

**Task:** Create a disposable repository and demonstrate the key operation from this topic. Capture the state before and after the command.

**Expected evidence:**
- The command used and its output.
- The resulting `git status` or `git log`.
- A short explanation of why the result is correct.
- One failure condition and the safe recovery approach.

## Knowledge check

1. What repository state does this operation inspect or modify?
2. Which inspection command would you run before executing it?
3. What could go wrong if the command is run against a shared branch or production repository?

**Answer guide:** Explain the state transition, identify a verification command, and distinguish reversible local operations from shared-history or destructive operations.

## Further reading

- [W3Schools Git Tutorial](https://www.w3schools.com/git/)
- [W3Schools Git Syllabus](https://www.w3schools.com/git/git_syllabus.asp)
- [Official Git documentation](https://git-scm.com/docs)
