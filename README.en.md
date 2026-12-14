# deja-pi-manual

A Pi extension that exposes past coding sessions through one manual command, `/deja`, with **no automatic recall whatsoever**.

Indexing, storage, and search come from upstream [vshulcz/deja-vu](https://github.com/vshulcz/deja-vu). This repository is not a reimplementation — it is a thin manual entry point into Pi.

## Why this instead of the automatic integration

The upstream integration searches history before every request and injects the results. Useful during long continuous work, at a cost:

- a retrieval + injection bill on every turn;
- irrelevant history diluting the context that actually matters;
- and the decision of *when* to look is usually human — "how did we fix that 400 last time" starts from your memory, not the model's.

So this extension hands the trigger back to you: no hooks, no prompt injection, no tool-result rewriting. Call `/deja` when you want it; pay nothing when you don't.

## Difference from the default integration

| | This extension | Upstream default |
|---|---|---|
| Registers | only the `/deja <query>` command | command + automatic recall hooks |
| Token cost per turn | 0 | retrieval + injection every turn |
| When it searches | on explicit call | before every request |
| Underlying call | `deja search --no-embed -- <query>` | depends on config |

## Install upstream first

The `deja` executable must come from upstream. Follow its instructions to install and build the index:

https://github.com/vshulcz/deja-vu

## Install this extension

```bash
pi install git:github.com/QUNIXNG/deja-pi-manual
```

Or copy `deja.ts` into `~/.pi/agent/extensions/` and run `/reload`.

## Usage

```text
/deja GROUP_DISABLED
/deja pi-lens upgrade
/deja astra tmp_path
/deja status
/deja -- status
```

`/deja status` shows the CLI version and path without searching history. To search for the word `status`, use `/deja -- status`. Searches run asynchronously.

The argument is free text: a filename, a command, an error fragment, or a description of what you were doing. Results are shown as a notification; when nothing matches it says so explicitly instead of failing silently.

## Executable lookup order

1. `DEJA_BIN`;
2. `deja` on `PATH` (`deja.exe` on Windows);
3. `~/.local/bin/deja`;
4. the binary shipped in `@vshulcz/deja-vu-<platform>-<arch>`, resolved first from this extension and then from Pi’s npm directory (`~/.pi/agent/npm` by default; `PI_CODING_AGENT_DIR` overrides its parent).

If none is found the command reports an error.

## Requirements

- A Pi / PiDeck extension runtime.
- An installed, indexed upstream `deja-vu`.
- Per-search limits: 120 s timeout, 4 MB output.

## Version

Current `v0.1.2`. See [Releases](https://github.com/QUNIXNG/deja-pi-manual/releases).

## License

No license declared here; `deja-vu` licensing follows its upstream repository.
