# Install Silk

The installer supports **Linux x86-64** and **macOS on Apple Silicon**. It downloads the compiler, language server, standard library and C headers. These guides use the latest successful development build.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh -s -- --latest
export PATH="$HOME/.silk/bin:$PATH"
silk --version
silk --help
```

Save the `export` line in your shell profile to keep the command available in new terminals. If `silk` already existed, use `command -v silk` to check which executable your shell found.

## Choose a build

The [release manifest](https://releases.silklang.org/releases.json) lists two channels. **Latest** advances after a successful release. **Pinned** changes when the maintainers select a build. Omitting the flag installs the pinned build.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh
```

For a repeatable setup, install an exact semantic version with `--version` or a release ID from [Downloads](/releases) with `--release`. These two commands select the same build. Run either one.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh -s -- --version 0.1.0-dev.13278+ga1b1ceb73931
curl -fsSL https://releases.silklang.org/install.sh | sh -s -- --release 13278-a1b1ceb73931
```

Use `silk --version --json` to record the semantic version, release ID, full commit and host target in a build log. In this version, `dev.13278` identifies a prerelease and `+ga1b1ceb73931` identifies its source commit. Older builds that predate the version index can still be installed by ID.

The installer checks the archive’s SHA-256 against the manifest, stores each build under `~/.silk/versions/<id>`, then points `~/.silk/bin/silk` at that build. Run the installer again to switch. Projects can [require a compiler version](/docs/projects/dependencies) without changing the installed build.

Set `SILK_HOME` in your shell before installing to use a different location. Put `$SILK_HOME/bin` on your path in that case.

## Check the installation

[Create and run a project](/docs/get-started/your-first-program). If the compiler cannot find `std.io`, check that you kept the installed directory together. For a compiler built from source, use `--stdlib` with the path to the matching [standard library](https://github.com/silk-lang/silk/tree/main/stdlib).
