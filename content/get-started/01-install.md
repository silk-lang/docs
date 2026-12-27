# Install Silk

The installer supports **Linux x86-64** and **macOS on Apple Silicon**. It downloads the compiler, language server, standard library and C headers. These guides use the latest successful development build.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh -s -- --latest
export PATH="$HOME/.silk/bin:$PATH"
silk --help
```

Save the `export` line in your shell profile to keep the command available in new terminals. If `silk` already existed, use `command -v silk` to check which executable your shell found.

## Choose a build

The [release manifest](https://releases.silklang.org/releases.json) lists two channels. **Latest** advances after a successful release. **Pinned** changes when the maintainers select a build. Omitting the flag installs the pinned build.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh
```

For a repeatable setup, choose an ID from [Downloads](/releases). This command installs the build used to check these examples.

```sh
curl -fsSL https://releases.silklang.org/install.sh | sh -s -- --release 13210-f55904ea3859
```

The installer checks the archive’s SHA-256 against the manifest, stores each build under `~/.silk/versions/<id>`, then points `~/.silk/bin/silk` at that build. Run the installer again with another ID to switch. To see the active ID, run `readlink "$HOME/.silk/bin/silk"`.

Set `SILK_HOME` in your shell before installing to use a different location. Put `$SILK_HOME/bin` on your path in that case.

## Check the installation

[Create and run a project](/docs/get-started/your-first-program). If the compiler cannot find `std.io`, check that you kept the installed directory together. For a compiler built from source, use `--stdlib` with the path to the matching [standard library](https://github.com/silk-lang/silk/tree/main/stdlib).
