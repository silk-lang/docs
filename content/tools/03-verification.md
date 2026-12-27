# Contracts and proofs

Run `silk verify` to check the [contracts](/docs/reference/verification) on your functions. A proof covers every input allowed by the preconditions for the selected build configuration. Ordinary builds ignore the clauses.

## Verify a loop

Save this function as `search.silk`. It scans a slice for a byte. The contract promises that the result is the end marker or a valid index holding the requested byte.

```silk verify
fn indexOf(data: &[u8], wanted: u8) -> usize
  ensures { result <= data.len }
  ensures { result == data.len || data[result] == wanted }
{
  var i: usize = 0
  while (i < data.len && data[i] != wanted)
    invariant { i <= data.len }
    decreases { data.len - i }
  {
    i += 1
  }
  return i
}
```

```sh
silk verify search.silk
silk verify --filter indexOf --timings search.silk
```

The first command should report one proved contract. The second narrows the run to names containing `indexOf` and shows where the time went, including cached results.

The invariant allows `i` to reach the end of the slice. At that point, `i < data.len` is false, so the loop condition skips the read. The number of remaining bytes decreases on each iteration.

## Reproduce two different outcomes

Try each edit separately and rerun `silk verify search.silk`.

- Change `i < data.len` to `i <= data.len` in the loop condition. The verifier reports a **failed** proof and shows an empty slice as a counterexample. The code attempts to read `data[0]` when there are no elements.
- Restore the strict comparison and remove the `decreases` clause. The proof becomes **partial**. The verifier can still establish the postconditions for calls that return, but no longer proves termination.

## Choose the scope

| Command | Scope |
| --- | --- |
| `silk verify` | All targets of the current project |
| `silk verify --target hello` | A [named target](/docs/projects/tasks) |
| `silk verify -m app` | A [workspace member](/docs/projects/workspaces) |
| `silk verify -O2 search.silk` | One entry file, with optimization level visible to compile-time conditions |

Verify with the same platform, flags and optimization level that select the code you ship. With a file, `--target` takes a platform triple. `Build.isTest` is false during verification.

The verifier checks indexing, division, assertions and call preconditions reached from contracts. Code no contract reaches is outside the proof. For example, a caller without a contract can pass invalid arguments unchecked. Add `ensures { true }` to check a function's operations even when you have no stronger postcondition.

## Interpret the exit status

| Status | Meaning |
| --- | --- |
| `0` | All contracts are `proved` or `partial`, or no contracts were found |
| `1` | A contract `failed`, or code it needs did not compile |
| `2` | Invalid command line |
| `3` | A result is `conditional`, `unknown` or `not checked`, or the filter matched nothing |

**A partial proof covers only calls that return.** Check for a loop without `decreases` or recursion. A conditional proof relies on an unproved assumption about another function. For an unknown result, read the reason. Increasing `--budget` can help with a solver limit but cannot resolve unsupported operations or too many paths.

Use `--no-cache` to repeat proofs from scratch and `-j 2` to limit parallel work. Proofs assume valid raw pointers, correct aliasing, one thread and enough stack. Run [tests](/docs/tools/testing) too, particularly for unsafe code, external calls and concurrency. See the [verifier reference](https://github.com/silk-lang/silk/blob/main/docs/verification.md) for the full assumptions and limits.
