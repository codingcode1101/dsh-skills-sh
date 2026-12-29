# Issue tracker: GitHub

Issues and specs for
 this repo live as GitHub issues. Use the `gh
` CLI for all operations.

## Conventions

- 
**Create an issue**: `gh issue create --title
 "..." --body "..."`. Use a heredoc for multi
-line bodies.
- **Read an issue**: `gh issue 
view <number> --json number,title,body,labels
,comments`.
- **List issues**: `gh issue list
 --state open --json number,title,body,labels
,comments --jq '[.[] | {number, title, body, 
labels: [.labels[].name], comments: [.comment
s[].body]}]'` with appropriate `--label` and 
`--state` filters.
- **Make an issue a sub-is
sue of a parent**: `gh issue create --parent 
<parent> ...`, or `gh issue edit <parent> --a
dd-sub-issue <child>` afterwards (`gh` 2.94+)
. Older `gh`: `gh api --method POST repos/<ow
ner>/<repo>/issues/<parent>/sub_issues -F sub
_issue_id=<child-db-id>` (database id, as in 
**Blocking** below). Without sub-issues, put 
`Part of #<parent>` at the top of the child b
ody.
- **Blocking**: GitHub's **native issue 
dependencies**, the canonical, UI-visible rep
resentation. Add an edge with `gh issue creat
e --blocked-by <n>,<n> ...` or `gh issue edit
 <child> --add-blocked-by <blocker>` (`gh` 2.
94+). Older `gh`: `gh api --method POST repos
/<owner>/<repo>/issues/<child>/dependencies/b
locked_by -F issue_id=<blocker-db-id>`, where
 `<blocker-db-id>` is the blocker's numeric *
*database id** (`gh api repos/<owner>/<repo>/
issues/<n> --jq .id`, _not_ the `#number` or 
`node_id`). Where dependencies aren't availab
le, fall back to a `Blocked by: #<n>, #<n>` l
ine at the top of the child body. A ticket is
 unblocked when every blocker is closed.
- **
Count open blockers**: `gh api repos/<owner>/
<repo>/issues/<n> --jq .issue_dependencies_su
mmary.blocked_by` (open blockers only; 0 mean
s startable). `gh issue view <n> --json block
edBy` also lists closed blockers, so filter i
t: `--jq '[.blockedBy.nodes[] | select(.state
 == "OPEN")] | length'`.
- **Comment on an is
sue**: `gh issue comment <number> --body "...
"`
- **Apply / remove labels**: `gh issue edi
t <number> --add-label "..."` / `--remove-lab
el "..."`
- **Close**: post the explanation w
ith `gh issue comment <number> --body "..."`,
 then `gh issue close <number>`. On an alread
y-closed issue, `gh issue close --comment` dr
ops the comment and still exits 0.

Infer the
 repo from `git remote -v`; `gh` does this au
tomatically when run inside a clone.

File is
sues only into the user's own repo. Never fil
e into `mattpocock/skills` (the repo these sk
ills come from) unless the user owns it. In a
 fork, `gh` can default to the upstream paren
t, so before the first `gh issue create` of a
 session, check the target with `gh repo view
 --json nameWithOwner` and confirm it with th
e user if it is not their repo.

## Pull requ
ests as a triage surface

**PRs as a request 
surface: no.** _(Set to `yes` if this repo tr
eats external PRs as feature requests; `/tria
ge` reads this flag.)_

When set to `yes`, PR
s run through the same labels and states as i
ssues, using the `gh pr` equivalents:

- **Re
ad a PR**: `gh pr view <number>`, then `gh pr
 view <number> --comments` (off a TTY, `--com
ments` prints only the comments, not the body
), and `gh pr diff <number>` for the diff.
- 
**List external PRs for triage**: `gh api --p
aginate 'repos/{owner}/{repo}/pulls?state=ope
n' --jq '.[] | select(.author_association | I
N("OWNER","MEMBER","COLLABORATOR") | not) | {
number, title, author: .user.login, author_as
sociation, labels: [.labels[].name]}'`.
- **C
omment / label / close**: `gh pr comment`, `g
h pr edit --add-label`/`--remove-label`, `gh 
pr close`.

GitHub shares one number space ac
ross issues and PRs, so a bare `#42` may be e
ither: resolve with `gh pr view 42` and fall 
back to `gh issue view 42`.

## When a skill 
says "publish to the issue tracker"

Create a
 GitHub issue.

## When a skill says "fetch t
he relevant ticket"

Read it as in **Read an 
issue** above.

## Wayfinding operations

Use
d by `/wayfinder`. The **map** is a single is
sue with **child** issues as tickets.

- **Ma
p**: a single issue labelled `wayfinder:map`,
 holding the Notes / Decisions-so-far / Fog b
ody. `gh issue create --label wayfinder:map`.

- **Child ticket**: an issue linked to the m
ap as a GitHub sub-issue (see **Make an issue
 a sub-issue of a parent**). Where sub-issues
 aren't enabled, add the child to a task list
 in the map body and put `Part of #<map>` at 
the top of the child body. Labels: `wayfinder
:<type>` (`research`/`prototype`/`grilling`/`
task`). Once claimed, the ticket is assigned 
to the driving dev.
- **Blocking**: see **Blo
cking** under Conventions.
- **Frontier query
**: list the map's open sub-issues with no as
signee and no open blocker, in map order; the
 first wins. `gh api --paginate repos/{owner}
/{repo}/issues/<map>/sub_issues --jq '.[] | s
elect(.state == "open" and (.assignees | leng
th) == 0 and .issue_dependencies_summary.bloc
ked_by == 0) | "#\(.number) \(.title)"'`. Wit
hout sub-issues, read the children from the m
ap's task list instead, and drop any with an 
assignee or an open issue in its `Blocked by`
 line.
- **Claim**: `gh issue edit <n> --add-
assignee @me`, the session's first write.
- *
*Resolve**: `gh issue comment <n> --body "<an
swer>"`, then `gh issue close <n>`, then add 
a context pointer (gist + link) under the map
's `## Decisions so far` heading.


