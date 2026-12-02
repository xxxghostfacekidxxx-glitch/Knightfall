# Miss Chaos on more devices

The release has two separate ways to run locally. Neither uses a hosted inference service.

- **Full Core 018:** Linux, Python 3.11+, and CPU PyTorch. The launcher checks the pinned model files, creates a separate standby copy on first run, and starts a loopback-only gateway. It has exact tools and an explicitly experimental neural mode. Release verification uses x86-64 Linux. Chromebook Linux is the first device pilot; ability to install CPU PyTorch and this specific device's performance still need verification.
- **Lite exact tools:** Standard Python 3.11+, without model files, PyTorch, or a server. A small standalone ZIP is available. This is the candidate for Android with an existing compatible Python environment such as Termux. The package is Linux-tested; it has not been verified on Android hardware. Lite does not start or emulate the neural model.

## Full release quickstart

Extract the ZIP into the Linux home directory. If Python and CPU PyTorch are not already set up, the tested Python environment used PyTorch 2.10.0. Installing dependencies for the first time needs internet or a local wheel cache. The release ZIP does not contain PyTorch. Use the official [Chromebook Linux setup](https://support.google.com/chromebook/answer/9145439) and [PyTorch install instructions](https://pytorch.org/get-started/previous-versions/) if needed.

From the extracted directory, in the Python environment that has CPU PyTorch:

```sh
python3 training/chaos-core-018/standalone/offline.py check
python3 training/chaos-core-018/standalone/offline.py run
```

Leave the second command running. Open another terminal in the same directory:

```sh
python3 training/chaos-core-018/standalone/offline.py status
python3 training/chaos-core-018/standalone/offline.py ask "Add 7 and 5"
```

The answer should be `12`. Unsupported exact questions return exit code 2 without attempting neural generation. Ctrl+C stops the full service. If an existing standby does not match, the launcher refuses to overwrite it. No public ports, credentials, accounts, or site settings are required.

## Lite quickstart

After extracting the Lite ZIP, run from the extracted directory:

```sh
python3 -S training/chaos-core-018/standalone/offline.py lite "Add 7 and 5"
```

Do not use Lite's portability to infer that the full neural model works on Android. For a full mobile release, measure speed and memory with a representative device before enabling it. For a public site release, use the separate [release gate](RELEASE.md). Core 018's prior general free-answer diagnostic was 0/20; packaging does not improve that number.
